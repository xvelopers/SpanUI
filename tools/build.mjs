import { publishNative } from "./native.mjs"
import { publishTemplates } from "./templates.mjs"
import { publishCreate } from "./create.mjs"
import { previewHead } from "./preview.mjs"
import { publishHtml } from "./html.mjs"
import { componentSource } from "./component-source.mjs"
import { iconModule, registry, licenses } from "./icons.mjs"
import { layoutExamples } from "./layouts/examples.mjs"
import { layoutIds, layoutSource } from "./layouts/index.mjs"
import { projectFile } from "../components/layouts.ts"
import { formModules, formFile } from "./form-files.mjs"
import { strToU8, zipSync } from "fflate"
import { publishFamilies, publishGuides } from "./agent-files.mjs"
import { companionDemos } from "./families.mjs"
import assert from "node:assert/strict"
import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { compileStyle } from "@vue/compiler-sfc"
import { build } from "esbuild"
import { createExports, projectSource, vueModule } from "./exports.mjs"

import { formDemos } from "./forms.mjs"
import { blocks } from "./blocks.mjs"
import {
  componentIds,
  standalone,
  standaloneDescriptions,
} from "../components/catalog.ts"
import {
  adapterIds,
  frameworkIds,
  frameworks,
} from "../components/frameworks.ts"
import { componentApi } from "./mcp-index.mjs"
import { pages } from "./pages.mjs"

process.chdir(fileURLToPath(new URL(".", import.meta.url)))
const app = ".."
const source = app + "/components"
const destination = app + "/public/standalone"
const mcpIndex = {}
const entries = {}
const singles = {}
const { inventory, renderExample } = await import("./examples/index.mjs")
const examples = await inventory()
for (const id of Object.keys(companionDemos)) examples[id] ??= []
const docs = Object.keys(examples)

// Validate the full catalog before generating any downloads.
assert.deepEqual(
  (await readdir(source + "/styles")).sort(),
  componentIds.map((id) => id + ".css").sort(),
  "Each component needs one shared stylesheet"
)
assert.deepEqual(
  Object.keys(standaloneDescriptions).sort(),
  componentIds,
  "Component descriptions"
)
for (const id of componentIds) {
  assert.match(id, /^[a-z0-9-]+$/)
  assert.ok(docs.includes(id), "Missing example catalog entry for " + id)
  assert.ok(
    standalone[id] && standaloneDescriptions[id],
    "Missing component documentation for " + id
  )
}
for (const framework of adapterIds) {
  const { extension } = frameworks[framework]
  const files = (await readdir(source + "/" + framework)).filter(
    (file) => file !== "icons.ts"
  )
  const expected = componentIds.flatMap((id) =>
    companionDemos[id]
      ? [id + "." + extension]
      : [id + "." + extension, id + ".demo." + extension]
  )
  assert.deepEqual(
    files.sort(),
    expected.sort(),
    framework + " sources must match the component catalog"
  )
}

await mkdir(destination, { recursive: true })
// Browser ESM files also work with plain HTML and future framework adapters.
await build({
  entryPoints: formModules
    .filter((id) => id !== "use-form")
    .map((id) => id + ".ts"),
  outdir: destination + "/forms",
  format: "esm",
  bundle: false,
  target: "es2022",
})
for (const id of formModules.filter((id) => id !== "use-form")) {
  const file = destination + "/forms/" + id + ".js"
  await writeFile(
    file,
    (await readFile(file, "utf8")).replaceAll(
      'from "./form-validation"',
      'from "./form-validation.js"'
    )
  )
}
await build({
  entryPoints: formModules
    .filter((id) => id !== "use-form")
    .map((id) => id + ".ts"),
  outdir: destination + "/forms/single",
  format: "esm",
  bundle: true,
  target: "es2022",
})
// Ship the example photos with the snippet. The component itself stays image-free.
const thumbnails = await Promise.all(
  [
    ...["workspace", "desk", "office"].map(
      (name) => "assets/attachment/" + name + ".avif"
    ),
    ...[
      "one.jpeg",
      "two.png",
      "three.png",
      "cover.png",
      "owner.jpeg",
      "10.png",
      "02.png",
    ].map((file) => "assets/avatars/" + file),
  ].map(async (path) => {
    const file = path.split("/").at(-1)
    const image = await readFile(path)
    return [
      "./" + file,
      "data:image/" +
        file.split(".").at(-1) +
        ";base64," +
        image.toString("base64"),
    ]
  })
)
function inlinePhotos(code) {
  for (const [path, uri] of thumbnails) code = code.replaceAll(path, uri)
  return code
}
for (const filename of ["geist-latin-wght-normal.woff2", "LICENSE"]) {
  const relative = filename === "LICENSE" ? filename : "files/" + filename
  await copyFile(
    "../node_modules/@fontsource-variable/geist/" + relative,
    destination + "/" + filename
  )
}

// Compile copies of the actual files in isolation, outside the app, with no aliases.
for (const framework of adapterIds) {
  const { extension } = frameworks[framework]
  const directory = "fixtures/" + framework
  for (const subdir of ["layouts", "components"])
    await mkdir(directory + "/spanui/" + subdir, { recursive: true })
  const catalog = iconModule(framework)
  await Promise.all(
    [directory, directory + "/spanui", source + "/" + framework].map((folder) =>
      writeFile(folder + "/icons.ts", catalog)
    )
  )
  await writeFile(destination + "/" + framework + "-icons.ts", catalog)
  const sources = new Map()
  const isolated = "fixtures/single-" + framework
  await mkdir(isolated, { recursive: true })
  for (const id of [...componentIds, ...layoutIds]) {
    const file = id + "." + extension
    const code = layoutIds.includes(id)
      ? await layoutSource(id, framework)
      : await componentSource(framework, file)
    assert.match(code, /<style[\s>]/, file + " requires embedded CSS")
    assert.doesNotMatch(code, /@apply|@import|tailwindcss|\bcn\(/)
    sources.set(id, code)
    const path = projectFile(file)
    const modular = projectSource(path, code)
    await writeFile(
      destination + "/" + framework + "-" + id + "-modular.txt",
      layoutIds.includes(id) ? modular : code
    )
    if (!layoutIds.includes(id))
      await writeFile(
        destination + "/" + framework + "-" + id + "-project.txt",
        modular
      )
    await writeFile(directory + "/" + path, modular)
    // Component-only demos still use their flat, colocated component files.
    if (!layoutIds.includes(id)) await writeFile(directory + "/" + file, code)
  }
  const helpers = new Map()
  for (const id of formModules) {
    const sourcePath = (id === "use-form" ? framework + "/" : "") + id + ".ts"
    const code = (await readFile(sourcePath, "utf8")).replace(
      'from "../form-validation"',
      'from "./form-validation"'
    )
    helpers.set(id, code)
    await writeFile(destination + "/" + formFile(framework, id), code)
    await writeFile(directory + "/" + id + ".ts", code)
  }
  await writeFile(
    destination + "/" + framework + "-forms.zip",
    zipSync(
      Object.fromEntries(
        [...helpers].map(([id, code]) => [id + ".ts", strToU8(code)])
      )
    )
  )
  for (const [id, code] of helpers) {
    const files = { [id + ".ts"]: strToU8(code) }
    const single = code.replace(
      /^import [^\n]+ from "\.\/form-validation"$/m,
      () => {
        const core = helpers.get("form-validation")
        files["form-validation.ts"] = strToU8(core)
        return core
      }
    )
    assert.doesNotMatch(single, /from "\.\//)
    const prefix = destination + "/" + framework + "-module-" + id
    await Promise.all([
      writeFile(prefix + ".txt", code),
      writeFile(prefix + "-standalone.txt", single),
      writeFile(prefix + ".zip", zipSync(files)),
      writeFile(isolated + "/module-" + id + ".ts", single),
    ])
  }
  const distribution = createExports(framework, sources, destination, helpers)
  const layoutParts = {}
  for (const id of layoutIds) {
    const file = id + "." + extension
    const result = await distribution.emit(
      framework + "-" + id,
      file,
      sources.get(id),
      false
    )
    layoutParts[id] = result.parts
    await writeFile(isolated + "/" + file, result.single)
  }
  await writeFile(
    destination + "/" + framework + "-layouts.json",
    JSON.stringify(layoutParts)
  )
  for (const id of componentIds) {
    const name = framework + "-" + id
    const main = companionDemos[id]
      ? (
          await renderExample(
            id,
            { name: id },
            framework,
            "",
            companionDemos[id]
          )
        ).code
      : inlinePhotos(
          await readFile(
            source + "/" + framework + "/" + id + ".demo." + extension,
            "utf8"
          )
        )
    const component = await distribution.emit(
      name,
      id + "." + extension,
      sources.get(id),
      false
    )
    await writeFile(isolated + "/" + id + "." + extension, component.single)
    mcpIndex[id] ??= {
      description: standaloneDescriptions[id],
      usage: standalone[id],
    }
    const filename = id + "." + extension
    mcpIndex[id][framework] = componentApi(
      filename,
      await readFile(directory + "/" + filename, "utf8"),
      main
    )
    mcpIndex[id][framework].dependencies = component.parts
    const variants = []
    for (const entry of examples[id]) {
      const variant = await renderExample(id, entry, framework, main)
      if (entry.suffix === "rtl") {
        const height = {
          card: 440,
          chart: 465,
          "code-block": 416,
          "data-table": 451,
          field: 730,
          table: 480,
          typography: 2360,
        }[id]
        if (height) variant.height = height
      }
      if (id === "command" && entry.suffix === "scrollable")
        variant.height = 360
      variant.code = inlinePhotos(variant.code)
      variants.push(variant)
    }
    for (const variant of [null, ...variants]) {
      const key = variant ? id + "." + variant.suffix : id + ".demo"
      const preview = variant ? name + "--" + variant.suffix : name
      const code = variant?.code ?? main
      const file = key + "." + extension
      const result = await distribution.emit(
        variant ? preview : name + "-demo",
        file,
        code,
        true
      )
      if (variant) variant.parts = result.parts
      else mcpIndex[id][framework].demoParts = result.parts
      await writeFile(directory + "/" + file, code)
      await writeFile(isolated + "/" + file, result.single)
      await emitPreview(directory, framework, preview, key, id)
    }
    await writeFile(
      destination + "/" + name + ".json",
      JSON.stringify(variants)
    )
    await writeFile(
      destination + "/" + name + "-manifest.json",
      JSON.stringify({
        dependencies: component.parts,
        parts: mcpIndex[id][framework].demoParts,
      })
    )
    mcpIndex[id][framework].examples = variants.map(({ suffix, title }) => ({
      suffix,
      title,
    }))
  }
  await publishFamilies(mcpIndex, framework, sources, destination)
  const pageList = []
  const blockList = []
  const layoutPreviews = {}
  for (const [id, definition] of Object.entries({
    ...pages,
    ...blocks,
    ...formDemos,
    ...layoutExamples,
  })) {
    const block = Object.hasOwn(blocks, id)
    const demo = Object.hasOwn(formDemos, id)
    const layout = Object.hasOwn(layoutExamples, id)
    const key =
      (layout
        ? "layout-example-"
        : demo
          ? "api-"
          : block
            ? "block-"
            : "page-") + id
    const preview = framework + "-" + key
    const variant = await renderExample(
      id,
      { name: id, title: definition.title, parts: definition.parts },
      framework,
      "",
      definition
    )
    const filename = key + "." + extension
    const { parts, single, modular, helperFiles } = await distribution.emit(
      preview,
      filename,
      variant.code,
      true
    )
    variant.parts = parts
    variant.code = modular
    if (helperFiles.length) variant.helpers = helperFiles
    await writeFile(isolated + "/" + filename, single)
    await writeFile(directory + "/" + filename, variant.code)
    await emitPreview(directory, framework, preview, key, id)
    if (demo) continue
    if (layout) {
      assert.ok(parts.includes(id), key + " must demonstrate " + id)
      const { code, ...meta } = variant
      layoutPreviews[id] = { ...meta, kind: "layout-example" }
      continue
    }
    if (block) {
      const { code, ...meta } = variant
      blockList.push(meta)
    } else pageList.push(variant)
  }
  for (const [id, block] of Object.entries({
    "app-shell": "layout-01",
    "block-page": "layout-03",
  })) {
    layoutPreviews[id] = blockList.find((b) => b.name === block)
  }
  for (const id of layoutIds)
    assert.ok(
      layoutPreviews[id]?.parts.includes(id),
      "Missing example for " + id
    )
  await writeFile(
    destination + "/" + framework + "-layout-examples.json",
    JSON.stringify(layoutPreviews)
  )
  await writeFile(
    destination + "/" + framework + "-blocks.json",
    JSON.stringify(blockList)
  )
  await writeFile(
    destination + "/" + framework + "-pages.json",
    JSON.stringify(pageList)
  )
  await writeFile(
    destination + "/" + framework + "-icon-index.json",
    JSON.stringify(distribution.iconIndex)
  )
}
await writeFile(
  destination + "/icons.json",
  JSON.stringify({ registry, licenses })
)

async function emitPreview(directory, framework, preview, key, id) {
  const main = key === id + ".demo"
  const layout =
    key.startsWith("block-") ||
    key.startsWith("api-") ||
    key === "layout-example-block"
      ? "#app{padding:0;align-items:start}"
      : key === "layout-example-sidebar-header"
        ? "#app{align-items:start}"
        : !main
          ? ""
          : ["accordion", "collapsible"].includes(id)
            ? "#app{align-items:start;padding-top:40px}"
            : ["chart", "sidebar"].includes(id)
              ? "#app{padding:0}"
              : id === "questionnaire"
                ? "#app{align-items:end;padding-bottom:32px}"
                : id === "progress"
                  ? "#app{padding-inline:40px}"
                  : ""
  const mount = {
    react: `import {createRoot} from "react-dom/client"
import App from "./${key}.${frameworks[framework].extension}"
createRoot(document.getElementById("app")).render(<App />)`,
    vue: `import {createApp} from "vue"
import App from "./${key}.${frameworks[framework].extension}"
createApp(App).mount("#app")`,
  }[framework]
  assert.ok(mount, "Missing preview adapter for " + framework)
  const entry = directory + "/" + key + ".entry.jsx"
  await writeFile(entry, mount)
  entries[preview] = entry
  const singleEntry = "fixtures/single-" + framework + "/" + key + ".entry.jsx"
  await writeFile(singleEntry, mount)
  singles[preview] = singleEntry
  await writeFile(
    destination + "/" + preview + ".html",
    `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${id} · ${framework}</title>
${previewHead(id, { layout })}
</head>
<body><main id="app"></main><script type="module" src="./${preview}.js"></script></body></html>`
  )
}
const previewOptions = {
  absWorkingDir: process.cwd(),
  format: "esm",
  splitting: true,
  bundle: true,
  jsx: "automatic",
  minify: true,
  define: {
    "process.env.NODE_ENV": '"production"',
    __VUE_OPTIONS_API__: "true",
    __VUE_PROD_DEVTOOLS__: "false",
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
  },
  plugins: [
    {
      name: "single-file-vue",
      setup(builder) {
        builder.onLoad({ filter: /\.vue$/ }, async ({ path }) => {
          const { script, styles: css } = vueModule(
            await readFile(path, "utf8"),
            path
          )
          const id = "ui-" + path.split(/[\\/]/).at(-1).replaceAll(".", "-")
          const styles = css.map((content) => {
            const style = compileStyle({ id, source: content, filename: path })
            if (style.errors.length) throw style.errors[0]
            return (
              "document.head.appendChild(document.createElement('style')).textContent=" +
              JSON.stringify(style.code)
            )
          })
          return { contents: script + "\n" + styles.join("\n"), loader: "ts" }
        })
      },
    },
  ],
}
await build({ ...previewOptions, entryPoints: entries, outdir: destination })
await build({
  ...previewOptions,
  entryPoints: singles,
  outdir: "fixtures/single-dist",
})
const remaining = docs.filter((id) => !componentIds.includes(id))
const templates = await publishHtml(destination, mcpIndex)
await publishNative(destination, mcpIndex, templates)
await publishCreate(destination)
await publishTemplates()
await publishGuides(mcpIndex, destination)
await writeFile("fixtures/mcp-index.json", JSON.stringify(mcpIndex))
// The Worker needs search metadata, not the Node-based example generators.
const summaries = (group) =>
  Object.fromEntries(
    Object.entries(group).map(([id, { title, parts }]) => [
      id,
      { title, parts },
    ])
  )
await writeFile(
  "fixtures/mcp-worker.json",
  JSON.stringify({
    layoutIds,
    registry,
    licenses,
    blocks: summaries(blocks),
    pages: summaries(pages),
  })
)
await writeFile(
  destination + "/index.json",
  JSON.stringify({ converted: componentIds, remaining }, null, 2)
)
console.log(
  "Standalone components (" + frameworkIds.join(", ") + "):",
  componentIds.length,
  "of",
  docs.length
)
console.log("Still to convert:", remaining.join(", "))
