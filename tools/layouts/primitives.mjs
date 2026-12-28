import { format } from "prettier"
import { nativeColors } from "../component-source.mjs"
import { readFile } from "node:fs/promises"

const gap = '"sm"|"md"|"lg"'
export const primitives = {
  stack: { props: { gap } },
  inline: {
    props: {
      gap,
      justify: '"start"|"between"|"end"',
      align: '"start"|"center"',
    },
  },
  grid: {
    props: {
      gap,
      columns: '1|2|3|4|5|"auto"|"wide-start"|"wide-end"',
      responsive: "boolean",
    },
  },
  container: { props: { size: '"sm"|"md"|"lg"|"full"' } },
  "page-header": { tag: "header" },
  "page-content": { tag: "main", props: { flush: "boolean" } },
  "auth-layout": { props: { variant: '"centered"|"split"|"panel"' } },
  "dashboard-layout": {
    tag: "section",
    attrs: 'data-shell-inset=""',
    props: { scroll: '"page"|"content"' },
  },
  "sidebar-layout": { props: { variant: '"flat"|"floating"|"inset"' } },
  "sidebar-trigger": {
    tag: "Button",
    attrs:
      'type="button" size="icon-sm" variant="ghost" data-toggle="" aria-label="Toggle sidebar"',
    path: "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM9 3v18",
  },
  "sidebar-close": {
    tag: "button",
    attrs: 'type="button" data-close="" aria-label="Close sidebar"',
    path: "m6 6 12 12M18 6 6 18",
  },
  "sidebar-rail": {
    tag: "button",
    attrs: 'type="button" aria-label="Toggle sidebar rail"',
  },
  "sidebar-inset": { tag: "section" },
  "sidebar-group-label": { tag: "span" },
  "sidebar-menu": { props: { variant: '"default"|"actions"' } },
  "sidebar-menu-button": { tag: "button", attrs: 'type="button" data-nav=""' },
  "sidebar-menu-sub": {},
  "sidebar-header": { tag: "header" },
  "sidebar-footer": {
    tag: "footer",
    props: { variant: '"default"|"profile"' },
  },
  "sidebar-content": { tag: "nav" },
  "sidebar-submenu": { tag: "details" },
  "sidebar-group": { tag: "section" },
  "sidebar-menu-item": { tag: "button", attrs: 'type="button" data-nav=""' },
  "metric-card": { tag: "Card" },
  "chart-panel": { tag: "Card", attrs: 'size="lg"' },
}

export async function primitiveSource(id, framework) {
  const { tag = "div", props = {}, attrs = "", path } = primitives[id]
  const name = id
    .split("-")
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join("")
  const vue = framework === "vue"
  const component = tag === "Card" || tag === "Button"
  const file = tag.toLowerCase()
  const fallback = path
    ? '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      (vue ? "stroke-width" : "strokeWidth") +
      '="2"><path d="' +
      path +
      '"/></svg>'
    : ""
  const keys = Object.keys(props)
  const decl = keys.map((k) => k + "?:" + props[k]).join(";")
  const css = await readFile(new URL(id + ".css", import.meta.url), "utf8")
  const bindings = keys
    .map((k) =>
      vue ? ":data-" + k + '="' + k + '"' : "data-" + k + "={" + k + "}"
    )
    .join(" ")
  const code = vue
    ? `<script setup lang="ts">
 ${component ? "import " + tag + ' from "./' + file + '.vue"' : ""}
 ${decl ? "defineProps<{" + decl + "}>()" : ""}
 </script>
 <template><${tag} class="pl-${id}" ${attrs} ${bindings}>${fallback ? "<slot>" + fallback + "</slot>" : "<slot/>"}</${tag}></template>
 <style>${nativeColors(css)}</style>`
    : `import * as React from "react"
 ${component ? "import { " + tag + ' } from "./' + file + '"' : ""}
 const css=\`${css}\`
 export function ${name}({className="",children,${keys.map((k) => k + ",").join("")}...props}:React.ComponentPropsWithoutRef<${component ? "typeof " + tag : JSON.stringify(tag)}> & {${decl}}) {
 return <><style href="spanui-${id}" precedence="components">{css}</style><${tag} ${attrs} {...props} className={"pl-${id} "+className} ${bindings}>{children${fallback ? " ?? (" + fallback + ")" : ""}}</${tag}></>
 }`
  return format(code, {
    parser: vue ? "vue" : "typescript",
    semi: false,
    trailingComma: "es5",
  })
}
