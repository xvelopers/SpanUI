import {
  frameworks,
  frameworkIds,
  adapterIds,
  defaultFramework,
} from "../components/frameworks.ts"
import { readFile, writeFile } from "node:fs/promises"
import { strToU8, zipSync } from "fflate"
import { familyOf, symbolName } from "./families.mjs"

const families = {
  card: "Use CardHeader, CardContent and CardFooter as direct children. Put CardTitle, CardDescription and optional CardAction in CardHeader.",
  field:
    "Use FieldLegend first in FieldSet. Within Field, link FieldLabel to the control and connect FieldDescription and FieldError with aria-describedby.",
  "input-otp":
    "InputOTP renders a single input. Use a render function in React or a scoped slot in Vue to pass code to InputOTPSlot within InputOTPGroup.",
  "dropdown-menu":
    "Place DropdownMenuTrigger first with DropdownMenuContent next. Inside it, group actions and pair DropdownMenuSubTrigger with DropdownMenuSubContent inside DropdownMenuSub. Radio items need DropdownMenuRadioGroup.",
}

// Every family uses the same module paths. Merging archives shares dependencies.
export async function publishFamilies(index, fw, sources, destination) {
  const ext = "." + frameworks[fw].extension
  for (const [name, rule] of Object.entries(families)) {
    const members = Object.keys(index).filter((id) => familyOf(id) === name)
    const files = {}
    const imports = members.map((id) => {
      const alias = fw === "vue" ? "default as " : ""
      return (
        "export { " +
        alias +
        symbolName(id) +
        ' } from "../spanui-parts/' +
        id +
        (fw === "vue" ? ext : "") +
        '"'
      )
    })
    const entry = name + "/index.ts"
    files[entry] = strToU8(imports.join("\n") + "\n")
    for (const id of members)
      for (const dep of [id, ...index[id][fw].dependencies])
        files["spanui-parts/" + dep + ext] ??= strToU8(sources.get(dep))
    const key = fw + "-" + name + "-family"
    const family = {
      name,
      members,
      rule,
      entry,
      archive: "/standalone/" + key + ".zip",
      import:
        "import { " +
        members.map(symbolName).join(", ") +
        ' } from "./' +
        name +
        '"',
    }
    await writeFile(destination + "/" + key + ".zip", zipSync(files))
    for (const id of members) index[id][fw].family = family
  }
  for (const [id, entry] of Object.entries(index)) {
    const api = entry[fw]
    api.usedWith = api.demoParts.filter((part) => part !== id)
    api.usedBy = Object.keys(index).filter(
      (other) => other !== id && index[other][fw].demoParts.includes(id)
    )
    await writeFile(
      destination + "/" + fw + "-" + id + "-api.json",
      JSON.stringify(api)
    )
  }
}
export async function publishGuides(index, folder) {
  const heading = [
    "# SpanUI",
    "",
    "> Native controls for HTML, React 19 and Vue 3.5+. No additional runtime packages or Tailwind. Paths are relative to the SpanUI site root.",
    "",
    "## Guides",
    "- [Installation](/docs/installation)",
    "- [Icons](/docs/icons) use named imports from ./icons. Standalone copies embed SVGs. Modular ZIPs include icons.ts when needed. Use get_icons with framework and comma-separated names to combine icon sets.",
    "- [Theming](/docs/theming)",
    "- [React layouts](/docs/layouts/react/app-shell) and [Vue layouts](/docs/layouts/vue/app-shell) include stack, inline, grid, container, page-header, page-content, auth-layout, dashboard-layout, sidebar-layout, app-shell, side-panel-layout, block-page and block. Use get_layout for a module or get_page for layout-01, layout-02 or layout-03.",
    "- [Forms](/docs/forms/react) and [Vue forms](/docs/forms/vue)",
    "- [React useForm](/standalone/react-forms.zip) and [Vue useForm](/standalone/vue-forms.zip) share [createForm for browser JavaScript](/standalone/forms/form-validation.js). Attach form.ref to the form and use named inputs. See [validation](/docs/forms/react/validation#validator).",
    "- [React Hooks](/docs/hooks/use-form) and [Vue Composables](/docs/composables/use-form) cover useForm and useFieldArray. [Utilities](/docs/utilities/react/create-form) include createForm, validators, schema adapters and draft persistence. Request get_form_module with format standalone for one file.",
    "- [MCP](/docs/mcp) and [agent skill](/standalone/SKILL.md)",
    "- [Complete API guide](/llms-full.txt)",
    "",
    "For plain HTML, copy /standalone/html-{id}.txt or download /standalone/html-{id}.zip with separate HTML, CSS and optional JavaScript files.",
    "For a React or Vue example use /standalone/{framework}-{id}-demo-standalone.txt. For editable shared modules use /standalone/{framework}-{id}-demo.zip. Use the same module once per project. API metadata is at /standalone/{framework}-{id}-api.json.",
    "",
    "## Composition",
    ...Object.values(families).map((rule) => "- " + rule),
    "",
    "## Components",
  ]
  const short = [...heading],
    full = [...heading]
  for (const [id, entry] of Object.entries(index)) {
    const links = frameworkIds.map((fw) => {
      const label =
        fw === defaultFramework ? symbolName(id) : frameworks[fw].label
      return "[" + label + "](/docs/components/" + fw + "/" + id + ")"
    })
    short.push("- " + links.join(" · ") + " — " + entry.description)
    full.push("", "### " + symbolName(id), "", entry.usage)
    for (const fw of frameworkIds) {
      const api = entry[fw]
      full.push(
        "",
        "[" + fw + "](/docs/components/" + fw + "/" + id + ")",
        fw === "html"
          ? "Copy /standalone/html-" +
              id +
              ".txt or download /standalone/html-" +
              id +
              ".zip."
          : api.import,
        JSON.stringify(api)
      )
    }
  }
  for (const kind of ["blocks", "pages"]) {
    const list = JSON.parse(
      await readFile(
        folder + "/" + defaultFramework + "-" + kind + ".json",
        "utf8"
      )
    )
    for (const lines of [short, full]) {
      lines.push("", kind === "blocks" ? "## Blocks" : "## Pages")
      for (const item of list) {
        const file = kind.slice(0, -1) + "-" + item.name
        lines.push(
          "- " +
            item.title +
            " · " +
            adapterIds
              .map(
                (fw) =>
                  "[" +
                  frameworks[fw].label +
                  "](/standalone/" +
                  fw +
                  "-" +
                  file +
                  ".zip)"
              )
              .join(" · ") +
            (lines === full
              ? " — " + [...item.parts, ...(item.helpers ?? [])].join(", ")
              : "")
        )
      }
    }
  }
  await writeFile(folder + "/../llms.txt", short.join("\n") + "\n")
  await writeFile(folder + "/llms-full.txt", full.join("\n") + "\n")
  await writeFile(
    folder + "/SKILL.md",
    await readFile("../skills/spanui/SKILL.md")
  )
}
