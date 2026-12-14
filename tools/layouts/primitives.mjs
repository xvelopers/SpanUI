import { format } from "prettier"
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
  grid: { props: { gap, columns: "1|2|3|4", responsive: "boolean" } },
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
  "sidebar-header": { tag: "header" },
  "sidebar-footer": { tag: "footer" },
  "sidebar-content": { tag: "nav" },
  "sidebar-submenu": { tag: "details" },
  "sidebar-group": { tag: "section" },
  "sidebar-menu-item": { tag: "button", attrs: 'type="button" data-nav=""' },
  "metric-card": { tag: "Card", attrs: 'size="lg"' },
  "chart-panel": { tag: "Card", attrs: 'size="lg"' },
}

export async function primitiveSource(id, framework) {
  const { tag = "div", props = {}, attrs = "" } = primitives[id]
  const name = id
    .split("-")
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join("")
  const vue = framework === "vue"
  const component = tag === "Card"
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
 ${component ? 'import Card from "./card.vue"' : ""}
 ${decl ? "defineProps<{" + decl + "}>()" : ""}
 </script>
 <template><${tag} class="pl-${id}" ${attrs} ${bindings}><slot/></${tag}></template>
 <style>${css}</style>`
    : `import * as React from "react"
 ${component ? 'import { Card } from "./card"' : ""}
 const css=\`${css}\`
 export function ${name}({className="",children,${keys.map((k) => k + ",").join("")}...props}:React.ComponentPropsWithoutRef<${component ? "typeof Card" : JSON.stringify(tag)}> & {${decl}}) {
 return <><style href="spanui-${id}" precedence="components">{css}</style><${tag} ${attrs} {...props} className={"pl-${id} "+className} ${bindings}>{children}</${tag}></>
 }`
  return format(code, {
    parser: vue ? "vue" : "typescript",
    semi: false,
    trailingComma: "es5",
  })
}
