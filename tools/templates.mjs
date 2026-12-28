import { mkdir, readFile, readdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { join, dirname, posix } from "node:path"
import { projectFile, projectSuffix } from "../components/layouts.ts"
import { build } from "vite"
import vue from "@vitejs/plugin-vue"
import { publishApps } from "./template-apps.mjs"
import { zipSync } from "fflate"
import { iconModule, iconNames } from "./icons.mjs"
import { initial, themeBundle } from "../src/lib/create-theme.ts"

const project = fileURLToPath(new URL("../", import.meta.url))
const output = join(project, "public/standalone")
export const templates = ["bloom-studio", "fold-pdf"]
const read = (file) => readFile(file, "utf8")

export async function publishTemplates() {
  for (const slug of templates) await publishTemplate(slug)
}

async function publishTemplate(slug) {
  const source = join(project, "templates", slug)
  const root = join(project, "tools/fixtures", slug)
  const files = {}
  const icons = new Set()
  // Resolve only the modular files used by the template, including nested imports.
  async function add(name, code) {
    files[name] = Buffer.from(code)
    for (const icon of iconNames(code)) icons.add(icon)
    for (const [, specifier, id] of code.matchAll(
      /from ["'](\.\.?\/(?:[\w-]+\/)*([\w-]+)\.vue)["']/g
    )) {
      const path = posix.join(posix.dirname(name), specifier)
      if (!path.startsWith("spanui/")) continue
      if (path !== projectFile(id + ".vue"))
        throw Error(name + " imports " + id + " from the wrong folder")
      if (!files[path])
        await add(
          path,
          await read(join(output, "vue-" + id + projectSuffix(id)))
        )
    }
  }
  for (const name of await readdir(source))
    await add(name, await read(join(source, name)))
  await add("spanui/icons.ts", iconModule("vue", [...icons]))
  if (slug === "bloom-studio") {
    const { css, faces } = themeBundle(initial)
    files["spanui/theme.css"] = Buffer.from(css)
    for (const face of faces) {
      files["spanui/" + face.path] = await readFile(
        join(project, "public", face.src)
      )
      files["spanui/" + face.licensePath] = await readFile(
        join(project, "public", face.license)
      )
    }
  }
  const { dependencies, devDependencies: dev } = JSON.parse(
    await read(join(project, "package.json"))
  )
  const versions = { ...dependencies, ...dev }
  const pick = (...names) =>
    Object.fromEntries(names.map((name) => [name, versions[name]]))
  const manifest = {
    name: "spanui-" + slug,
    version: "1.0.0",
    private: true,
    type: "module",
    scripts: {
      dev: "vite",
      build: "vue-tsc --noEmit && vite build",
      preview: "vite preview",
    },
    dependencies: pick(
      "vue",
      "@lucide/vue",
      ...(files["spanui/theme.css"] ? [] : ["@fontsource-variable/figtree"])
    ),
    devDependencies: pick(
      "vite",
      "@vitejs/plugin-vue",
      "vue-tsc",
      "typescript"
    ),
  }
  files["package.json"] = Buffer.from(JSON.stringify(manifest, null, 2))
  files["LICENSE.md"] = await readFile(join(project, "LICENSE.md"))
  for (const name in manifest.dependencies)
    files["licenses/" + name.split("/").join("-") + ".txt"] = await readFile(
      join(project, "node_modules", name, "LICENSE")
    )
  for (const [name, bytes] of Object.entries(files)) {
    const path = join(root, name)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, bytes)
  }
  const builds = await build({
    root,
    configFile: false,
    publicDir: false,
    plugins: [vue()],
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    logLevel: "error",
    build: {
      write: false,
      lib: {
        entry: join(root, "main.ts"),
        formats: ["iife"],
        name: "SpanUITemplate",
      },
    },
  })
  const assets = [builds].flat().flatMap((result) => result.output)
  const js = assets.find((a) => a.type === "chunk").code
  const css = assets.find((a) => a.fileName.endsWith(".css")).source
  const preview = files["index.html"]
    .toString()
    .replace("</head>", () => "<style>" + css + "</style></head>")
    .replace(
      /<script[^>]+><\/script>/,
      () => "<script>" + js.replaceAll("</script", "<\\/script") + "</script>"
    )
  files["preview.html"] = Buffer.from(preview)
  await writeFile(join(output, slug + ".html"), preview)
  await writeFile(join(output, slug + ".zip"), zipSync(files))
  await publishApps(slug, files, pick)
}
if (import.meta.main) await publishTemplates()
