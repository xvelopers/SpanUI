import {
  frameworks,
  frameworkIds,
  adapterIds,
  nativeIds,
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
  const defaultExport = fw === "vue" || fw === "svelte"
  for (const [name, rule] of Object.entries(families)) {
    const members = Object.keys(index).filter((id) => familyOf(id) === name)
    const files = {}
    const imports = members.map((id) => {
      const alias = defaultExport ? "default as " : ""
      return (
        "export { " +
        alias +
        symbolName(id) +
        ' } from "../spanui-parts/' +
        id +
        (defaultExport ? ext : "") +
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
      rule: nativeIds.includes(fw)
        ? "Import the parts you need from this directory. The component examples show where each part goes inside its parent."
        : rule,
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
    "> " +
      Object.keys(index).length +
      " components for " +
      frameworkIds
        .map((fw) =>
          [frameworks[fw].label, frameworks[fw].version]
            .filter(Boolean)
            .join(" ")
        )
        .join(", ") +
      ". Copy the source with its CSS. No Tailwind setup is required. Resolve paths from the SpanUI site root.",
    "",
    "## Choose a framework",
    ...frameworkIds.map(
      (fw) =>
        "- [" +
        frameworks[fw].label +
        " components](/standalone/" +
        fw +
        ") · Use framework " +
        fw
    ),
    "- [Website design system extractor](/design) matches colors, fonts and spacing from public HTML and CSS. Explore brand studies, download DESIGN.md or select Customize to edit the theme in Create.",
    "- [SpanUI Create](/create) previews themes. Pick a framework, customize colors, fonts and corners, then share a preset link or export theme CSS and a ZIP from Get Code.",
    "- [Color Picker](/docs/components/html/color-picker) supports HEX, RGB, opacity, presets and a native option. HTML uses data-variant for circle, swatch and inline. React and Vue use the variant prop.",
    "",
    "## Guides",
    "- [Installation](/docs/installation)",
    "- [Icons](/docs/icons) use named imports from ./icons. Standalone copies embed SVGs. Modular ZIPs include icons.ts when needed. Use get_icons with framework and comma-separated names to combine icon sets.",
    "- [Theming](/docs/theming)",
    "- [React layouts](/docs/layouts/react/app-shell) and [Vue layouts](/docs/layouts/vue/app-shell) include stack, inline, grid, container, page-header, page-content, auth-layout, dashboard-layout, sidebar-layout, app-shell, split-layout, block-page and block. Use get_layout for a module or get_page for layout-01, layout-02 or layout-03.",
    "- In modular layouts, blocks and pages keep layouts and widgets in spanui/layouts/, controls in spanui/components/ and icons in spanui/icons.ts. Form helpers sit beside the entry file.",
    "- [Forms](/docs/forms/react) and [Vue forms](/docs/forms/vue)",
    "- [React useForm](/standalone/react-forms.zip) and [Vue useForm](/standalone/vue-forms.zip) share [createForm for browser JavaScript](/standalone/forms/form-validation.js). Attach form.ref to the form and use named inputs. See [validation](/docs/forms/react/validation#validator).",
    "- [React Hooks](/docs/hooks/use-form) and [Vue Composables](/docs/composables/use-form) cover useForm and useFieldArray. [Utilities](/docs/utilities/react/create-form) include createForm, validators, schema adapters and draft persistence. Request get_form_module with format standalone for one file.",
    "- [MCP](/docs/mcp) and [agent skill](/standalone/SKILL.md)",
    "- [Library index](/llms.txt) and [full API guide](/llms-full.txt)",
    "",
    "## SpanUI CLI",
    "From the project directory with Node.js 22.12 or later, run npx spanui@latest init and then npx spanui@latest add button. Initialization saves settings in spanui.json.",
    "For one component without setup, use npx spanui@latest add <id>. Add -f <framework> to override auto-detection. Preview with --dry-run. Preserve local edits and compare with npx spanui@latest diff <id>.",
    "Use `npx spanui@latest add components` for all components without layouts. React and Vue support `npx spanui@latest add components layouts` for both groups, `npx spanui@latest add layout/grid layout/stack` for selected layouts and `npx spanui@latest add layouts` for all layouts and dashboard widgets. Short names like `grid` still work. Check `spanui.json` before installing. New projects install components in src/spanui/components/ (spanui/components/ for HTML) and layouts and dashboard widgets in src/spanui/layouts/. Initialization is optional.",
    "In Create → Get Code, “Include layouts and dashboard widgets” is checked by default for React and Vue. Copy spanui/ into src/ and import ./spanui/theme.css. For HTML keep spanui/ beside index.html. Existing spanui.json settings are respected. Without a config, users continuing a pre-0.5 flat installation should first set dir to the original folder and split to false in spanui.json.",
    "MCP get_layout files and get_page use the same spanui/ paths as modular ZIPs. Keep spanui/icons.ts beside the components/ and layouts/ folders. Single-component modules and their examples use local relative imports.",
    "Run npx spanui@latest mcp for the packaged read-only stdio server.",
    "",
    "## Read-only MCP",
    "For Streamable HTTP, connect to https://spanui.com/mcp without an API key. Use the local stdio server for offline access.",
    "In the SpanUI checkout, run npm ci and npm run generate with Node.js 24. Configure a stdio client to launch node with the absolute path to tools/mcp.mjs. No website process is required.",
    "Use get_guide with name index, skill or full. Pass framework to search_components, describe_component and list_examples. Use the exact returned ID and variant suffix with get_component. For one file request format standalone. For local imports inspect manifest, then request files.",
    "HTML, Svelte and Angular search covers components. Blocks, pages, icons and layouts use React or Vue. Browser form helpers use framework javascript with get_form_module.",
    "",
    "## Source files",
    "Read /standalone/index.json for component IDs. Replace {framework} and {id} below with a framework ID and component ID.",
    "Copy /standalone/{framework}-{id}.txt for standalone source or download /standalone/{framework}-{id}.zip for modular files. Inspect /standalone/{framework}-{id}-api.json for available examples and metadata.",
    "",
    "For HTML, paste the snippet into the body. Keep any script immediately after the markup. The ZIP contains HTML, CSS and optional JavaScript. For listed styles use /standalone/html-{id}--{suffix}.txt.",
    "For a React, Vue, Svelte or Angular example use /standalone/{framework}-{id}-demo-standalone.txt. For editable shared modules use /standalone/{framework}-{id}-demo.zip. For a named variant use /standalone/{framework}-{id}--{suffix}-standalone.txt. Reuse shared modules across components.",
    "",
    "## React and Vue composition",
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
    full.push(
      "",
      "### " + symbolName(id),
      "",
      entry.description,
      "",
      entry.usage
    )
    for (const fw of frameworkIds) {
      const api = entry[fw]
      full.push(
        "",
        "[" +
          fw +
          "](/docs/components/" +
          fw +
          "/" +
          id +
          ") · [Source](/standalone/" +
          fw +
          "-" +
          id +
          ".txt) · [API](/standalone/" +
          fw +
          "-" +
          id +
          "-api.json) · [ZIP](/standalone/" +
          fw +
          "-" +
          id +
          ".zip)",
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
      lines.push(
        "",
        kind === "blocks" ? "## Blocks" : "## Pages",
        "",
        "Use get_page with framework react or vue and the ID in parentheses."
      )
      for (const item of list) {
        const file = kind.slice(0, -1) + "-" + item.name
        lines.push(
          "- " +
            item.title +
            " (" +
            item.name +
            ") · " +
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
