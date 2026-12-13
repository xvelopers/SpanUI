import { transform } from "esbuild"
import postcss from "postcss"

// Specialize the copies of shared controls inside a complete block. Published
// components and modular ZIPs always retain all options for later reuse.
const options = {
  stack: ["Stack", "gap", "md"],
  inline: ["Inline", "gap", null],
  grid: ["Grid", "gap", "md"],
  button: ["Button", "variant", "default"],
  badge: ["Badge", "variant", "default"],
  "button-group": ["ButtonGroup", "orientation", "horizontal"],
  "sidebar-layout": ["SidebarLayout", "variant", "flat"],
  "auth-layout": ["AuthLayout", "variant", "centered"],
  container: ["Container", "size", "md"],
}

function staticOptions(id, markup) {
  if (!Object.hasOwn(options, id)) return
  const [tag, prop, fallback] = options[id]
  const used = new Set()
  const tags = markup.matchAll(new RegExp("<" + tag + "\\b([^>]*)>", "g"))
  let found = false
  for (const [, attrs] of tags) {
    found = true
    // Dynamic bindings and forwarded props require every variant.
    if (
      /\.\.\.|v-bind|:variant|:orientation|:size|:gap|data-variant/.test(attrs)
    )
      return
    const match = attrs.match(
      new RegExp("\\s" + prop + '\\s*=\\s*(?:"([\\w-]+)")?')
    )
    if (match && !match[1]) return
    used.add(match?.[1] ?? fallback)
  }
  if (found) return { prop, used }
}

export async function blockStyles(parts, source, sources, vue) {
  const markup = [source, ...parts.map((id) => sources.get(id))].join("\n")
  const styles = new Map()
  await Promise.all(
    parts.map(async (id) => {
      const code = sources.get(id)
      const css = vue
        ? code.match(/<style>([\s\S]*?)<\/style>/)?.[1]
        : code.match(/const css = (?:\/\* CSS \*\/\s*)?\x60([^\x60]*)\x60/)?.[1]
      if (!css || css.includes("${")) return
      const root = postcss.parse(css)
      const pick = staticOptions(id, markup)
      if (pick) {
        const attr = new RegExp("\\[data-" + pick.prop + '="([\\w-]+)"\\]')
        root.walkRules((rule) => {
          const selectors = rule.selectors.filter((selector) => {
            if (selector.includes(":not([data-" + pick.prop)) return true
            const match = selector.match(attr)
            return !match || pick.used.has(match[1])
          })
          if (!selectors.length) rule.remove()
          else rule.selectors = selectors
        })
      }
      const result = await transform(root.toString(), {
        loader: "css",
        minify: true,
        charset: "utf8",
      })
      styles.set(id, result.code.trim())
    })
  )
  return styles
}
