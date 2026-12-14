export function renderIcons(framework, names, registry, licenses) {
  const vue = framework === "vue"
  const definitions = names.map((name) => {
    if (!Object.hasOwn(registry, name)) throw Error("Unknown icon " + name)
    const { nodes, filled } = registry[name]
    return (
      "export const " +
      name +
      " = /* @__PURE__ */ spanUIIcon(" +
      JSON.stringify(nodes) +
      (filled ? ", true" : "") +
      ")"
    )
  })
  const notice = [...new Set(names.map((n) => registry[n].library))]
    .map((id) => "/*! " + id + "\n" + licenses[id] + "\n*/")
    .join("\n")
  return `${notice}
import { ${vue ? "h" : "createElement"} as createIconElement } from "${framework}"

type SpanUIIconProps = ${vue ? 'import("vue").SVGAttributes' : 'import("react").SVGProps<SVGSVGElement>'} & { size?: number | string; strokeWidth?: number | string }

function spanUIIcon(nodes: [string, Record<string, string>][], filled = false) {
  function Icon({ size = 16, color = "currentColor", strokeWidth = 2, ...attrs }: SpanUIIconProps) {
    return createIconElement("svg", {
      width: size, height: size, viewBox: "0 0 24 24",
      fill: filled ? color : "none", stroke: filled ? "none" : color,
      ${vue ? '"stroke-width": strokeWidth, "stroke-linecap": "round", "stroke-linejoin": "round"' : 'strokeWidth, strokeLinecap: "round", strokeLinejoin: "round"'},
      "aria-hidden": true, ...attrs
    }, nodes.map(([tag, props], key) => createIconElement(tag, { ...props, key })))
  }
  Icon.nodes = nodes
  return Icon
}

${definitions.join("\n")}
`
}
