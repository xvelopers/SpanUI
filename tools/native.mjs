import { format } from "prettier"
import { transformAsync } from "@babel/core"
import { createEs2015LinkerPlugin } from "@angular/compiler-cli/linker/babel"
import {
  NodeJSFileSystem,
  ConsoleLogger,
  LogLevel,
} from "@angular/compiler-cli"
import { readFile, mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { build } from "esbuild"
import { compile } from "svelte/compiler"
import {
  performCompilation,
  readConfiguration,
  formatDiagnostics,
} from "@angular/compiler-cli"
import { strToU8, zipSync } from "fflate"
import { frameworks, nativeIds } from "../components/frameworks.ts"
import { publishFamilies } from "./agent-files.mjs"
import { symbolName } from "./families.mjs"
import { inlineBehavior, nativeColors } from "./component-source.mjs"
import { previewHead } from "./preview.mjs"
import { nativeTemplate } from "./native-template.mjs"

const escape = (text) => text.replace(/\\|`|\$\{/g, "\\$&")
const read = (file) =>
  readFile(new URL("../components/html/" + file, import.meta.url), "utf8")

// Preserve types and isolate identically named helpers when a control combines
// several modules (e.g. DatePicker uses both calendar and popup behavior).
async function behavior(file) {
  if (!file) return ""
  let source = (await read(file)).trim()
  const alias = source.match(/^export \{ mount \} from "\.\/(.+)"/)
  if (alias) return behavior(alias[1])
  for (const match of source.matchAll(
    /^(import|export) \{ (.+?) \} from "(\.\.\/core\/|\.\/)([\w-]+)\.ts"/gm
  )) {
    const [, kind, list, path, id] = match
    const names = list.split(", ").map((name) => name.split(" as ")[0])
    const helpers =
      path === "./"
        ? await behavior(id + ".ts")
        : await inlineBehavior(id, names)
    if (id === "color-picker")
      return (
        helpers +
        "\nfunction mountControl(root: HTMLElement) { const picker = setupColorPicker(root); return () => picker.destroy() }"
      )
    if (kind === "export") return helpers + "\nconst mountControl = " + names[0]
    const returned = path === "./" ? "mount: mountControl" : names.join(", ")
    const group =
      "const { " +
      list.replaceAll(" as ", ": ") +
      " } = (() => {\n" +
      helpers +
      "\nreturn { " +
      returned +
      " }\n})()"
    source = source.replace(match[0], () => group)
  }
  return source.replace("export function mount(", "function mountControl(")
}

async function renderComponent(...args) {
  const source = component(...args)
  const options = {
    parser: "typescript",
    semi: false,
    trailingComma: "es5",
    embeddedLanguageFormatting: "off",
  }
  if (args[1] === "angular") return format(source, options)
  const [head, body] = source.split("</script>")
  return (
    '<script lang="ts">\n' +
    (await format(head.slice(head.indexOf(">") + 1), options)) +
    "</script>" +
    body
  )
}
function component(id, fw, view, css, script) {
  const { markup, props, slot } = view
  const name = symbolName(id)
  const fields = Object.entries(props)
  const sync = {
    ...(props.open ? { [id]: ["dialog", "open"] } : {}),
    select: ["select", "value", "items"],
    "multi-select": ["select", "values", "items"],
    "tags-input": ["", "values"],
    chart: ["", "data"],
    "number-field": ["input[type=hidden]", "value", "min", "max", "step"],
    slider: ["", "value", "min", "max"],
    "input-otp": ["input", "value"],
  }[id]
  const update = (angular) => {
    if (!sync || !script) return ""
    const [selector, ...keys] = sync
    const target =
      (angular ? "this.element().nativeElement" : "element") +
      (selector ? '.querySelector("' + selector + '")!' : "")
    if (props.open) {
      const current = angular ? "this.open()" : "open"
      return (
        (angular ? "afterRenderEffect" : "$effect") +
        "(() => {\n  const panel = " +
        target +
        "\n  if (" +
        current +
        " && !panel.open) panel.showModal()\n  else if (!" +
        current +
        " && panel.open) panel.close()\n})"
      )
    }
    const track = keys.map((k) => (angular ? "this." + k + "()" : k)).join(", ")
    return (
      (angular ? "afterRenderEffect" : "$effect") +
      "(() => {\n    void [" +
      track +
      "]\n    " +
      target +
      '.dispatchEvent(new Event("spanui-sync"))\n  })'
    )
  }
  if (fw === "svelte") {
    const types = fields.map(([key, p]) => key + "?: " + p.type)
    const params = fields.map(
      ([key, p]) =>
        key + " = " + (p.model ? "$bindable(" + p.value + ")" : p.value)
    )
    if (slot) {
      types.push("children?: Snippet")
      params.push("children")
    }
    const imports = [script && "onMount", slot && "type Snippet"].filter(
      Boolean
    )
    return `<script lang="ts">
${imports.length ? "import { " + imports.join(", ") + ' } from "svelte"' : ""}
import type { SvelteHTMLElements } from "svelte/elements"

type Props = Omit<SvelteHTMLElements["${view.tag}"], ${["children", ...Object.keys(props)].map((k) => JSON.stringify(k)).join(" | ")}> & {
  ${types.join("\n  ")}
}
let { ${[...params, "...attributes"].join(", ")} }: Props = $props()
${markup.includes("{instanceId}") ? "const instanceId = $props.id()" : ""}
${
  script
    ? `
let element: Parameters<typeof mountControl>[0]
onMount(() => {
  ${id === "tags-input" ? 'element.addEventListener("tags-change", event => values = (event as CustomEvent<string[]>).detail)' : ""}
  return mountControl(element)
})
${update(false)}

${script}`
    : ""
}
</script>

${markup}

${css ? "<style>\n:global {\n" + nativeColors(css) + "}\n</style>" : ""}
`
  }
  const angularImports = [
    "Component",
    "ViewEncapsulation",
    sync && script && "afterRenderEffect",
    fields.some(([, p]) => !p.model) && "input",
    fields.some(([, p]) => p.model) && "model",
    script && "afterNextRender, DestroyRef, ElementRef, inject, viewChild",
  ].filter(Boolean)
  return `import { ${angularImports.join(", ")} } from "@angular/core"

@Component({
  selector: "span-${id}",
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  host: { style: "display: contents" },
  template: \`
${escape(markup)}
\`,
  styles: \`
${escape(css)}\`
})
export class ${name} {
${fields.map(([key, p]) => "  readonly " + key + " = " + (p.model ? "model" : "input") + "<" + p.type + ">(" + p.value + ")").join("\n")}
${
  script
    ? `
  private readonly element = viewChild.required<ElementRef<Parameters<typeof mountControl>[0]>>("control")
  ${id === "multi-select" ? "updateSelection(field: HTMLSelectElement) { this.values.set(Array.from(field.selectedOptions, option => option.value)) }" : ""}
  ${id === "chart" ? "get encoded() { return JSON.stringify(this.data()) }" : ""}
  ${id === "tags-input" ? "get encoded() { return JSON.stringify(this.values()) }\n  updateTags(event: Event) { this.values.set((event as CustomEvent<string[]>).detail) }" : ""}
  constructor() {
    const destroy = inject(DestroyRef)
    ${update(true)}
    afterNextRender(() => {
      const dispose: void | (() => void) = mountControl(this.element().nativeElement)
      if (typeof dispose === "function") destroy.onDestroy(dispose)
    })
  }`
    : ""
}
}
${script}
`
}

function attributes(values, angular) {
  return Object.entries(values)
    .map(([key, v]) => {
      if (typeof v === "string")
        return " " + key + '="' + v.replaceAll("@", "&#64;") + '"'
      const expr = JSON.stringify(v)
      return angular
        ? " [" + key + "]=" + "'" + expr + "'"
        : " " + key + "={" + expr + "}"
    })
    .join("")
}

function demo(id, fw, statement, template) {
  const name = symbolName(id)
  return fw === "svelte"
    ? `<script lang="ts">
  ${statement}${template.includes("{instanceId}") ? "\n  const instanceId = $props.id()" : ""}
</script>

${template}
`
    : `import { Component } from "@angular/core"
${statement}

@Component({
  selector: "app-demo",
  standalone: true,
  imports: [${name}],
  host: { style: "display: contents" },
  template: \`${escape(template)}\`,
})
export class Demo {}
`
}
function archive(files) {
  return zipSync(
    Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)]))
  )
}
const fixture = "fixtures/native"
export async function publishNative(dir, index, templates) {
  const entries = {}
  const singles = {}
  for (const fw of nativeIds) {
    const sources = new Map()
    const angular = fw === "angular"
    const ext = "." + frameworks[fw].extension
    const folder = fixture + "/" + fw
    await mkdir(folder, { recursive: true })
    await writeFile(dir + "/" + fw + "-icon-index.json", "{}")
    for (const [id, { markup, css, file, variants }] of templates) {
      const key = fw + "-" + id
      const name = symbolName(id)
      const statement = angular
        ? "import { " + name + ' } from "./' + id + '"'
        : "import " + name + ' from "./' + id + '.svelte"'
      const view = nativeTemplate(id, fw, markup, !!file)
      const script = id === "toggle" ? "" : await behavior(file)
      const code = await renderComponent(
        id,
        fw,
        view,
        css,
        view.context ? "" : script
      )
      sources.set(id, code)
      const entry = id + ext
      const parts = [id]
      const examples = []
      const outputs = {
        ".txt": code,
        "-standalone.txt": code,
        "-modular.txt": code,
        ".zip": archive({ [entry]: code }),
        "-manifest.json": JSON.stringify({ dependencies: [], parts }),
      }
      await writeFile(folder + "/" + entry, code)
      for (const example of [{ suffix: "" }, ...variants]) {
        const {
          suffix,
          title,
          body,
          values = {},
          before = "",
          after = "",
          height,
        } = example
        const variant = suffix ? "--" + suffix : ""
        const base = variant || "-demo"
        const tag = angular ? "span-" + id : name
        let children =
          body?.replaceAll("@", "&#64;") ??
          (suffix
            ? ""
            : ({ button: "Save changes", badge: "In review" }[id] ?? ""))
        // Projected controls need the same focus and ARIA bindings as the defaults.
        if (
          body &&
          !angular &&
          ["command", "dialog", "alert-dialog", "drawer", "sheet"].includes(id)
        ) {
          const { markup } = nativeTemplate(id, fw, example.html, !!file)
          children = markup.slice(
            markup.indexOf("{:else}") + 7,
            markup.lastIndexOf("{/if}")
          )
        }
        const element =
          "<" +
          tag +
          attributes(values, angular) +
          ">" +
          children +
          "</" +
          tag +
          ">"
        let template = view.context
          ? view.context.before + element + view.context.after
          : element
        let usage = demo(id, fw, statement, before + template + after)
        if (view.context && script) {
          template = template.replace(
            /^<([\w-]+)/,
            "<$1 " + (angular ? "#control" : "bind:this={element}")
          )
          usage = component(
            id,
            fw,
            {
              ...view,
              tag: "div",
              markup: before + template + after,
              props: {},
              slot: false,
            },
            "",
            script
          )
            .replace(
              'selector: "span-' + id + '"',
              'selector: "app-demo", imports: [' + name + "]"
            )
            .replace("export class " + name + " {", "export class Demo {")
          usage = angular
            ? statement + "\n" + usage
            : usage.replace(
                '<script lang="ts">',
                '<script lang="ts">\n' + statement
              )
        }
        const local = id + "." + (suffix || "demo") + ext
        const props = { ...view.props }
        for (const [key, value] of Object.entries(values))
          props[key] = { ...props[key], value: JSON.stringify(value) }
        const singleView = view.context
          ? nativeTemplate(id, fw, example.html ?? markup, !!file, true)
          : { ...view, props }
        if (body && !view.context) {
          const slot = angular
            ? /<ng-content>[\s\S]*?<\/ng-content>/
            : /\{#if children\}[\s\S]*?\{\/if\}/
          if (!slot.test(singleView.markup)) throw Error("Missing slot " + id)
          singleView.markup = singleView.markup.replace(slot, () => children)
          singleView.slot = false
        }
        singleView.markup = before + singleView.markup + after
        const standalone =
          suffix || view.context
            ? await renderComponent(id, fw, singleView, css, script)
            : code
        outputs[base + ".txt"] = usage
        outputs[base + "-standalone.txt"] = standalone
        outputs[base + ".zip"] = archive({ [local]: usage, [entry]: code })
        if (suffix) examples.push({ suffix, title, code: usage, parts, height })
        await writeFile(folder + "/" + local, usage)
        const preview = key + variant
        outputs[variant + ".html"] = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${id} · ${frameworks[fw].label}</title>${previewHead(id)}</head>
<body><main id="app">${angular ? "<app-demo></app-demo>" : ""}</main><script type="module" src="./${preview}.js"></script></body></html>`
        const single = id + ".single" + variant + ext
        if (suffix || view.context)
          await writeFile(folder + "/" + single, standalone)
        entries[preview] = mountApp(fw, local, "Demo")
        singles[preview] = mountApp(
          fw,
          suffix || view.context ? single : entry,
          name,
          id
        )
      }
      const properties = Object.fromEntries(
        Object.entries(view.props).map(([key, p]) => [
          key,
          {
            type: p.type,
            required: false,
            default: JSON.parse(p.value),
            bindable: p.model,
          },
        ])
      )
      const api = {
        file: entry,
        import: statement,
        usage: view.usage,
        guide: view.guide,
        props: Object.keys(properties).join(", "),
        schema: {
          properties,
          events: Object.fromEntries(
            Object.entries(properties)
              .filter(([, p]) => p.bindable)
              .map(([k, p]) => [
                angular ? k + "Change" : "bind:" + k,
                { type: p.type },
              ])
          ),
          inherited: [],
        },
        dependencies: [],
        demoParts: parts,
        examples: examples.map(({ title, suffix }) => ({ title, suffix })),
      }
      index[id][fw] = api
      outputs[".json"] = JSON.stringify(examples)
      await Promise.all(
        Object.entries(outputs).map(([suffix, data]) =>
          writeFile(dir + "/" + key + suffix, data)
        )
      )
    }
    await publishFamilies(index, fw, sources, dir)
  }
  await bundle(entries, singles, dir)
}

function mountApp(fw, file, name, id) {
  return fw === "angular"
    ? `import { bootstrapApplication } from "@angular/platform-browser"
import { provideZonelessChangeDetection } from "@angular/core"
import { ${name} } from "./compiled/${file.slice(0, -3)}.js"
${id ? 'document.querySelector("main").replaceChildren(document.createElement("span-' + id + '"))' : ""}
bootstrapApplication(${name}, { providers: [provideZonelessChangeDetection()] })`
    : `import { mount } from "svelte"
import App from "./svelte/${file}"
mount(App, {target:document.getElementById("app")})`
}

async function bundle(entries, singles, dir) {
  await writeFile(
    fixture + "/svelte/tsconfig.json",
    JSON.stringify({
      compilerOptions: {
        target: "ES2022",
        module: "esnext",
        moduleResolution: "bundler",
        strict: true,
        allowJs: true,
        skipLibCheck: true,
        types: [],
        isolatedModules: true,
        verbatimModuleSyntax: true,
      },
      include: ["*.svelte"],
    })
  )
  const config = fixture + "/tsconfig.json"
  await writeFile(
    config,
    JSON.stringify({
      compilerOptions: {
        target: "ES2022",
        module: "esnext",
        moduleResolution: "bundler",
        strict: true,
        experimentalDecorators: true,
        skipLibCheck: true,
        outDir: "compiled",
        rootDir: "angular",
        types: [],
      },
      angularCompilerOptions: { strictTemplates: true },
      include: ["angular/*.ts"],
    })
  )
  const result = performCompilation(readConfiguration(config))
  if (result.diagnostics.some((d) => d.category === 1))
    throw Error(formatDiagnostics(result.diagnostics))
  const cache = new Map()
  for (const [registry, outdir] of [
    [entries, dir],
    [singles, "fixtures/single-dist"],
  ]) {
    await build({
      entryPoints: Object.keys(registry),
      outdir,
      format: "esm",
      bundle: true,
      minify: true,
      splitting: true,
      conditions: ["browser", "production"],
      define: { ngDevMode: "false", ngJitMode: "false" },
      plugins: [
        {
          name: "native-previews",
          setup(builder) {
            builder.onResolve({ filter: /^(angular|svelte)-/ }, (args) =>
              args.kind === "entry-point"
                ? { path: args.path, namespace: "demo" }
                : undefined
            )
            builder.onLoad({ filter: /.*/, namespace: "demo" }, (args) => ({
              contents: registry[args.path],
              resolveDir: resolve(fixture),
            }))
            builder.onLoad(
              { filter: /@angular[\\/].*\.mjs$/ },
              async ({ path }) => {
                if (cache.has(path)) return cache.get(path)
                const plugin = createEs2015LinkerPlugin({
                  fileSystem: new NodeJSFileSystem(),
                  logger: new ConsoleLogger(LogLevel.warn),
                })
                const { code } = await transformAsync(
                  await readFile(path, "utf8"),
                  {
                    filename: path,
                    compact: true,
                    babelrc: false,
                    configFile: false,
                    plugins: [plugin],
                  }
                )
                const module = { contents: code, loader: "js" }
                cache.set(path, module)
                return module
              }
            )
            builder.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
              if (cache.has(path)) return cache.get(path)
              const source = await readFile(path, "utf8")
              const { js, css } = compile(source, {
                filename: path,
                generate: "client",
                css: "external",
              })
              const styles = css?.code
                ? '\ndocument.head.appendChild(document.createElement("style")).textContent=' +
                  JSON.stringify(css.code)
                : ""
              const module = { contents: js.code + styles, loader: "js" }
              cache.set(path, module)
              return module
            })
          },
        },
      ],
    })
  }
}
