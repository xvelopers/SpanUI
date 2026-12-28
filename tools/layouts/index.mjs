import { primitives, primitiveSource } from "./primitives.mjs"
import { nativeColors } from "../component-source.mjs"
import { readFile } from "node:fs/promises"
import { format } from "prettier"
export { layoutIds } from "../../components/layouts.ts"
const sectionMenu = [
  ["main", "Move to main", "PanelLeft"],
  ["side", "Move to side panel", "PanelRight"],
  ["links", "Move to links", "List"],
  ["up", "Move up", "ArrowUp"],
  ["down", "Move down", "ArrowDown"],
  ["pin", "Keep open", "Pin"],
  ["reset", "Reset layout", "RotateCcw"],
]
  .map(
    ([key, title, icon]) =>
      '<button type="button" data-act="' +
      key +
      '"><' +
      icon +
      "Icon/>" +
      (key === "pin" ? "<PinOffIcon/>" : "") +
      "<span>" +
      title +
      "</span></button>"
  )
  .join("")
const blockType = `id:string;title:string;iconPath?:string;placement?:"main"|"side"|"links";rank?:number;count?:number;movable?:boolean;collapsible?:boolean;defaultCollapsed?:boolean;lazy?:boolean;flush?:boolean`
const panelType =
  "storageKey?:string;wide?:boolean;leftWidth?:number;rightWidth?:number"
const definitions = {
  "sidebar-provider": {
    name: "SidebarProvider",
    props: 'storageKey?:string;variant?:"flat"|"floating"|"inset"',
    fn: "mountSidebar",
    attrs: 'data-variant={variant ?? "flat"}',
    html: "CHILDREN",
  },
  "app-shell": {
    name: "AppShell",
    props: "storageKey?:string",
    fn: "mountShell",
    attrs: "",
    html: "CHILDREN",
  },
  "split-layout": {
    name: "SplitLayout",
    props: panelType + ";resizable?:boolean",
    fn: "mountPanels",
    attrs:
      "data-wide={wide || undefined} data-left-width={leftWidth} data-right-width={rightWidth} data-resizable={resizable || undefined}",
    html:
      "PANES" +
      ["list", "panel"]
        .map(
          (s) =>
            '<div data-resize="' +
            s +
            '" role="separator" aria-label="Resize ' +
            (s === "list" ? "record list" : "side panel") +
            '" aria-orientation="vertical" title="Drag or use the arrow keys. Double-click to reset." tabindex="0" hidden></div>'
        )
        .join(""),
  },
  "block-page": {
    name: "BlockPage",
    props: panelType + ";nav?:boolean",
    fn: "mountBlocks",
    attrs: "data-nav={String(nav !== false)}",
    html: `
 <div hidden data-registry="">CHILDREN</div>
 <SplitLayout STORAGE>
  LIST
  <div data-main="">
   <nav data-section-nav="" aria-label="Page sections"><button type="button" data-act="rail" aria-label="Toggle section labels"><PanelLeftOpenIcon/><PanelLeftCloseIcon/></button><div data-rail=""></div></nav>
   <div data-zone="main"></div>
  </div>
  <aside data-panel="" aria-label="Side panel">
   <div data-panel-list=""><span hidden data-link-icons=""><CircleAlertIcon/><ChevronRightIcon/></span><div data-links-card=""><div data-zone="links" data-link-list=""></div></div><div data-zone="side"></div></div>
   <div hidden data-link-detail=""><button type="button" data-act="back" aria-label="Back"><ArrowLeftIcon/></button><div data-link-body=""></div></div>
  </aside>
 </SplitLayout>
 <span data-announce="" aria-live="polite"></span>`,
  },
  block: {
    name: "Block",
    props: blockType,
    attrs:
      "data-section={id} data-icon={iconPath} data-label={title} data-count={count} data-placement={placement} data-rank={rank} data-movable={String(movable!==false)} data-collapsible={String(collapsible!==false)} data-default-collapsed={defaultCollapsed || undefined}",
    html: `
  <section class="pl-unit" data-unit="" aria-label={title}>
   <header>
   <div role="button" tabindex="0" draggable="true" data-act="handle" aria-label={"Move "+title} aria-description="Drag or use the arrow keys to move" title="Drag or use the arrow keys to move"><GripVerticalIcon/></div>
   <button type="button" data-act="collapse"><span data-title-icon="" hidden={!iconPath}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d={iconPath || ""}/></svg></span><span data-block-title="">TEXT_TITLE</span><small data-block-count="" hidden={!count}>TEXT_COUNT</small><span data-pin-icon=""><PinIcon/></span></button>
   BLOCK_ACTIONS
   <button data-act="full" type="button" aria-label="Fullscreen"><Maximize2Icon/><Minimize2Icon/></button>
   <button type="button" data-act="options" aria-label={"Options for "+title}><EllipsisIcon/></button>
   <div popover="auto" data-section-menu="">BLOCK_MENU${sectionMenu}</div>
   </header>
   <div data-body="" data-flush={flush || undefined}>CHILDREN</div>
  </section>`,
  },
}
const classes = {
  "sidebar-provider": "pl-sidebar-layout pl-sidebar-provider",
  "app-shell": "pl-shell",
  "split-layout": "pl-panels",
  "block-page": "pl-page",
  block: "pl-entry",
}
export async function layoutSource(id, framework) {
  if (primitives[id]) return primitiveSource(id, framework)
  const definition = definitions[id]
  const { name, fn, attrs, html } = definition
  const props =
    definition.props +
    (id === "sidebar-provider" && framework === "react"
      ? ";className?:string;style?:React.CSSProperties & Partial<Record<`--${string}`, string | number>>"
      : "")
  const vue = framework === "vue",
    page = id === "block-page",
    panels = id === "split-layout"
  const css = await readFile(
    new URL(
      "./" + (id === "sidebar-provider" ? "sidebar-layout" : id) + ".css",
      import.meta.url
    ),
    "utf8"
  )
  const logic = fn
    ? await readFile(new URL("./" + id + ".ts", import.meta.url), "utf8")
    : ""
  const rootClass =
    id === "sidebar-provider" && !vue
      ? 'style={style} className={"' + classes[id] + ' " + (className ?? "")}'
      : 'class="' + classes[id] + '"'
  const root =
    '<div ref="host" ' + rootClass + " " + attrs + ">" + html + "</div>"
  const names = props
    .split(";")
    .map((field) => field.split(":")[0].replace("?", ""))
    .join(",")
  const icons = [
    ...new Set([...html.matchAll(/<(\w+Icon)\b/g)].map(([, name]) => name)),
  ]
  const iconImport = icons.length
    ? "import { " + icons.join(", ") + ' } from "./icons"'
    : ""
  let code
  if (vue) {
    const template = root
      .replace(
        / ([\w-]+)=\{([^}]+)\}/g,
        (_, k, v) => " :" + k + '="' + v.replaceAll('"', "'") + '"'
      )
      .replace("CHILDREN", fn ? "<slot/>" : '<slot v-if="shown"/>')
      .replace(
        "PANES",
        '<Panes :main="$slots.default" :left="$slots.left" :right="$slots.right"/>'
      )
      .replace("BLOCK_ACTIONS", '<slot name="actions"/>')
      .replace("BLOCK_MENU", '<slot name="menu"/>')
      .replace(
        "STORAGE",
        ':storage-key="storageKey" :wide="wide" :left-width="leftWidth" :right-width="rightWidth" resizable'
      )
      .replace(
        "LIST",
        '<aside v-if="$slots.list" data-list=""><slot name="list"/></aside><aside v-else data-list="" data-pane="left"><slot name="left"/></aside>'
      )
      .replace("TEXT_TITLE", "{{ title }}")
      .replace("TEXT_COUNT", "{{ count }}")
    code = `<script setup lang="ts">
 import * as Vue from "vue"
 ${iconImport}
 ${page ? 'import SplitLayout from "./split-layout.vue"' : ""}
 ${logic}
 ${
   panels
     ? `// Pass slot functions as props so conditional slots trigger a render.
 function Panes({main,left,right}:{main?:Vue.Slot;left?:Vue.Slot;right?:Vue.Slot}){
   const content=main?.()??[]
   if(content.some(node=>node.props?.["data-main"]!=null))return content
   return [
     Vue.h("aside",{"data-list":"","data-pane":"left"},left?.()),
     Vue.h("section",{"data-main":"","data-pane":"main"},content),
     Vue.h("aside",{"data-panel":"","data-pane":"right"},right?.())
   ]
 }`
     : ""
 }
 const props=${page || !fn ? `withDefaults(defineProps<{${props}}>(),${page ? "{nav:true}" : "{movable:true,collapsible:true}"})` : `defineProps<{${props}}>()`}
 const host=Vue.ref<HTMLElement>()
 ${
   fn
     ? `let dispose:(()=>void)|undefined
 Vue.onMounted(()=>{dispose=${fn}(host.value!,props.storageKey)})
 Vue.onBeforeUnmount(()=>dispose?.())`
     : `const shown=Vue.ref(!props.lazy)
 Vue.onMounted(()=>host.value?.addEventListener("show-block",()=>{shown.value=true},{once:true}))`
 }
 </script>
 <template>${template}</template>
 <style>${nativeColors(css)}</style>`
  } else {
    const slots = page
      ? ["list", "left"]
      : panels
        ? ["left", "right"]
        : id === "block"
          ? ["actions", "menu"]
          : []
    const jsx = root
      .replace('ref="host"', "ref={host}")
      .replaceAll("class=", "className=")
      .replaceAll('tabindex="0"', "tabIndex={0}")
      .replaceAll("stroke-line", "strokeLine")
      .replaceAll("strokeLinecap", "strokeLinecap")
      .replaceAll("stroke-width", "strokeWidth")
      .replace("CHILDREN", fn ? "{children}" : "{shown&&children}")
      .replace(
        "PANES",
        `{explicit ? children : <>
        <aside data-list="" data-pane="left">{left}</aside>
        <section data-main="" data-pane="main">{children}</section>
        <aside data-panel="" data-pane="right">{right}</aside>
      </>}`
      )
      .replace("BLOCK_ACTIONS", "{actions}")
      .replace("BLOCK_MENU", "{menu}")
      .replace(
        "STORAGE",
        "storageKey={storageKey} wide={wide} leftWidth={leftWidth} rightWidth={rightWidth} resizable"
      )
      .replace(
        "LIST",
        '{list?<aside data-list="">{list}</aside>:<aside data-list="" data-pane="left">{left}</aside>}'
      )
      .replace("TEXT_TITLE", "{title}")
      .replace("TEXT_COUNT", "{count}")
    code = `"use client"
 import * as React from "react"
 ${iconImport}
 ${page ? 'import { SplitLayout } from "./split-layout"' : ""}
 ${logic}
 const css=\`${css}\`
 export function ${name}({children,${slots.map((s) => s + ",").join("")}${names}}:{children?:React.ReactNode;${slots.map((s) => s + "?:React.ReactNode;").join("")}${props}}){
 const host=React.useRef<HTMLDivElement>(null)
 ${panels ? `const explicit=React.Children.toArray(children).some(node=>React.isValidElement<{"data-main"?:unknown}>(node)&&node.props["data-main"]!=null)` : ""}
 ${
   fn
     ? `React.useLayoutEffect(()=>${fn}(host.current!,storageKey),[storageKey])`
     : `const [shown,setShown]=React.useState(!lazy)
 React.useLayoutEffect(()=>{const el=host.current!;const show=()=>setShown(true);el.addEventListener("show-block",show,{once:true});return ()=>el.removeEventListener("show-block",show)},[])`
 }
 return <><style href="spanui-${id}" precedence="components">{css}</style>${jsx}</>
 }`
  }
  return format(code, {
    parser: vue ? "vue" : "typescript",
    semi: false,
    trailingComma: "es5",
    printWidth: 110,
  })
}
