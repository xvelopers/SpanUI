import { zipSync, strToU8 } from "fflate"
import { snippets } from "../src/lib/blog-snippets.ts"
import { demos } from "../src/lib/blog-examples.ts"
import { frameworks, frameworkIds } from "../components/frameworks.ts"
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises"
import { loadEnv } from "vite"
import { transform } from "esbuild"
import { createHighlighter } from "shiki"
import { sitePaths, aliases } from "../src/lib/paths.ts"
import { sitemapXml } from "../src/lib/blog-indexing.ts"
import { siteOrigin } from "../src/lib/origin.ts"
import { components } from "../components/navigation.ts"

const env = loadEnv("production", process.cwd(), "VITE_")
const origin = siteOrigin(env.VITE_SITE_URL)
const pages = sitePaths()
if (new Set(pages).size !== pages.length) throw Error("Duplicate site path")
const redirects = aliases()
for (const [from, to] of redirects) {
  if (!pages.includes(to) || pages.includes(from))
    throw Error("Invalid redirect " + from + " to " + to)
}
// Use the very same layout components offered by the modular downloads.
await mkdir("src/generated/layouts", { recursive: true })
for (const name of ["container", "grid", "inline", "stack"]) {
  await copyFile(
    "public/standalone/react-" + name + "-modular.txt",
    "src/generated/layouts/" + name + ".tsx"
  )
}
await copyFile("LICENSE.md", "public/license.txt")
const output = (name: string, body: string) => writeFile("public/" + name, body)
const sheet = await transform(await readFile("components/spanui.css", "utf8"), {
  loader: "css",
  minify: true,
})
await output("spanui.min.css", sheet.code)
await output(
  "robots.txt",
  "User-agent: *\nAllow: /\n\nSitemap: " + origin + "/sitemap.xml\n"
)
// A raw static snapshot must not advertise pending articles.
await output("sitemap.xml", sitemapXml(pages, origin, {}, 0))
await output(
  "_redirects",
  Array.from(redirects, ([from, to]) => from + " " + to + " 307").join("\n") +
    "\n"
)
await output(
  "404.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · SpanUI</title><main style="font:1rem system-ui;max-width:34rem;margin:14vh auto;padding:2rem"><h1>Page not found</h1><a href="/docs">Browse SpanUI documentation</a></main></html>'
)
await copyFile("public/standalone/llms-full.txt", "public/llms-full.txt")
await mkdir("public/highlight", { recursive: true })
const highlighter = await createHighlighter({
  themes: ["github-light", "github-dark"],
  langs: [
    ...frameworkIds.map((fw) => frameworks[fw].extension),
    "css",
    "javascript",
    "shellscript",
  ],
})
let count = 0
async function highlight(id: string, code: string, lang: string) {
  const html = highlighter.codeToHtml(code, {
    lang,
    themes: { dark: "github-dark", light: "github-light" },
    transformers: [
      {
        pre(node) {
          node.properties["class"] = "highlighted-source"
        },
        code(node) {
          node.properties["data-line-numbers"] = ""
        },
        line(node) {
          node.properties["data-line"] = ""
        },
      },
    ],
  })

  await output("highlight/" + id + ".json", JSON.stringify({ html }))
  count++
}

for (const [file, code] of Object.entries(snippets)) {
  await highlight(
    "blog-" + file,
    code,
    file.endsWith(".sh") ? "shellscript" : file.split(".").pop()!
  )
}
for (const [name, { code }] of Object.entries(demos)) {
  const id = "blog-" + name
  await highlight(id, code, "html")
  await output("standalone/" + id + ".html", code)
  await writeFile(
    "public/standalone/" + id + ".zip",
    zipSync({ "index.html": strToU8(code) })
  )
}

for (const fw of frameworkIds) {
  const entries = await Promise.all(
    components.map(async ({ name, title }) => {
      const variants: Array<{ title: string; suffix: string; code: string }> =
        JSON.parse(
          await readFile(
            "public/standalone/" + fw + "-" + name + ".json",
            "utf8"
          )
        )
      // Only variants embedded in articles need their own highlighted source.
      for (const { suffix, code } of variants) {
        if (
          (name === "switch" && suffix === "description") ||
          (fw === "react" &&
            ((name === "dialog" && suffix === "close-button") ||
              (name === "carousel" && suffix === "size")))
        ) {
          await highlight(
            fw + "-" + name + "--" + suffix,
            code,
            frameworks[fw].extension
          )
        }
      }
      return {
        name,
        title,
        examples: [
          { title: "Overview", hash: "" },
          ...variants.map(({ title, suffix }) => ({
            title,
            hash: "#example-" + suffix,
          })),
        ],
      }
    })
  )
  await output(
    "standalone/" + fw + "-examples-index.json",
    JSON.stringify(entries)
  )
  for (const { name } of components) {
    const key = fw + "-" + name
    const manifest = JSON.parse(
      await readFile("public/standalone/" + key + "-manifest.json", "utf8")
    )
    const suffixes =
      fw === "html"
        ? ["", "-modular", "-css", ...(manifest.javascript ? ["-js"] : [])]
        : ["", "-demo", ...(manifest.dependencies.length ? ["-modular"] : [])]
    for (const suffix of suffixes) {
      const id = key + suffix
      const source = await readFile("public/standalone/" + id + ".txt", "utf8")
      const code = source.replace(
        /data:image\/(avif|jpeg|png);base64,[A-Za-z0-9+/=]+/g,
        "data:image/$1;base64,…"
      )
      await highlight(
        id,
        code,
        suffix === "-css"
          ? "css"
          : suffix === "-js"
            ? "javascript"
            : frameworks[fw].extension
      )
    }
  }
}
highlighter.dispose()
console.log(
  "Generated",
  pages.length,
  "URLs,",
  redirects.size,
  "redirects and",
  count,
  "highlighted snippets"
)
