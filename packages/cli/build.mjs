import { build } from "esbuild"
import {
  chmod,
  copyFile,
  mkdir,
  readdir,
  readFile,
  writeFile,
} from "node:fs/promises"
import { fileURLToPath } from "node:url"
import assert from "node:assert/strict"
import { componentIds } from "../../components/catalog.ts"
import {
  frameworks,
  frameworkIds,
  adapterIds,
} from "../../components/frameworks.ts"
import { layoutIds } from "../../components/layouts.ts"
import { loadIndex, preview } from "../../tools/catalog-files.mjs"
import { decode, styles, themeBundle } from "../../src/lib/create-theme.ts"

const local = (file) => fileURLToPath(new URL(file, import.meta.url))
const dist = local("dist")
await mkdir(dist + "/icons", { recursive: true })
const index = await loadIndex()
// Pre-render the same presets as Create. A font used by several styles is
// packed once, and component-only installs never have to read this file.
const themes = {}
const assets = {}
for (const style of styles) {
  const key = style.toLowerCase().replaceAll(" ", "-")
  const bundle = themeBundle(decode(style))
  themes[key] = bundle
  for (const { src, license } of bundle.faces) {
    assets[src] ??= await readFile(local("../../public" + src), "base64")
    assets[license] ??= await readFile(local("../../public" + license), "utf8")
  }
}
await writeFile(dist + "/themes.json", JSON.stringify({ themes, assets }))
const sources = {}
assert.deepEqual(Object.keys(index).sort(), [...componentIds].sort())
for (const id of componentIds) {
  for (const fw of frameworkIds) {
    const key = fw + "-" + id + ".txt"
    assert.equal(index[id][fw].file, id + "." + frameworks[fw].extension)
    sources[key] = await preview(key)
    assert.ok(sources[key].trim(), key)
  }
}

for (const id of layoutIds) {
  for (const fw of adapterIds) {
    const key = fw + "-" + id + ".txt"
    sources[key] = await preview(key)
    assert.ok(sources[key].trim(), key)
  }
}

for (const fw of adapterIds) {
  sources[fw + "-icons.ts"] = await preview(fw + "-icons.ts")
}

// Include only the generated text read by MCP. Avoid thousands of small files
// in node_modules. Normal CLI commands never load the larger examples archive.
const extra = { "../llms.txt": await preview("../llms.txt") }
const files = await readdir(local("../../public/standalone"), {
  recursive: true,
})
for (const file of files.sort()) {
  const name = file.replaceAll("\\", "/")
  if (!/^[\w.-]+\.(json|txt|md)$|^forms\/(single\/)?[\w-]+\.js$/.test(name))
    continue
  if (Object.hasOwn(sources, name)) continue
  const base = name.replace(/-standalone\.txt$/, ".txt")
  if (Object.hasOwn(sources, base)) {
    assert.equal(await preview(name), sources[base])
    continue
  }
  extra[name] = await preview(name)
}
for (const [name, data] of Object.entries({ index, sources, extra })) {
  await writeFile(dist + "/" + name + ".json", JSON.stringify(data))
}
for (const name of ["registry.json", "lucide-LICENSE", "tabler-LICENSE"]) {
  await copyFile(local("../../tools/icons/" + name), dist + "/icons/" + name)
}
await copyFile(local("../../LICENSE.md"), local("LICENSE.md"))

// Bundle the repository's MCP implementation with an offline file provider.
await build({
  entryPoints: { cli: local("cli.mjs"), mcp: local("../../tools/mcp.mjs") },
  platform: "node",
  format: "esm",
  target: "node22",
  bundle: true,
  outdir: dist,
  outExtension: { ".js": ".mjs" },
  external: ["./mcp.mjs"],
  plugins: [
    {
      name: "packed-data",
      setup(builder) {
        builder.onResolve({ filter: /^\.\/catalog-files\.mjs$/ }, () => ({
          path: local("registry.mjs"),
        }))
      },
    },
  ],
})
await chmod(dist + "/cli.mjs", 0o755)
console.log(
  "Packed",
  componentIds.length,
  "components,",
  Object.keys(sources).length,
  "sources and the MCP server"
)
