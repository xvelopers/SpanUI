import { standalone } from "../components/catalog.ts"
import { frameworkIds } from "../components/frameworks.ts"
import assert from "node:assert/strict"
import { readFile, readdir, stat } from "node:fs/promises"
import { unzipSync } from "fflate"
import { checkBranding } from "./branding.mjs"

const project = new URL("../", import.meta.url)
const read = (file) => readFile(new URL(file, project))
let assets = 0
let entries = 0

function check(bytes, file) {
  const path = file.replace(/^dist\/client\//, "/")
  const text = Buffer.from(bytes).toString("utf8")
  checkBranding(text, path)
  if (path === "package-lock.json") {
    const packages = Object.keys(JSON.parse(text).packages)
    assert.deepEqual(
      packages.filter((id) =>
        /node_modules\/(?:tailwindcss$|@tailwindcss\/|tw-animate-css$)/.test(id)
      ),
      [],
      "The site and component generator must build without Tailwind"
    )
  }
  if (path.startsWith("/assets/") && path.endsWith(".css")) {
    assert.doesNotMatch(text, /--tw-|@apply\b|@tailwind\b|@utility\b/, path)
  }
  assets++
}

assert.deepEqual(
  await read("dist/client/license.txt"),
  await read("LICENSE.md")
)
check(await read("dist/client/docs/index.html"), "/docs")
for (const file of ["package-lock.json", "dist/client/llms.txt"]) {
  check(await read(file), file)
}
for (const folder of ["dist/client/"]) {
  const files = await readdir(new URL(folder, project), { recursive: true })
  const links = new Set()
  for (const file of ["llms.txt", "llms-full.txt", "standalone/SKILL.md"]) {
    const guide = await read(folder + file)
    assert.deepEqual(guide, await read("public/" + file), file)
    for (const [, url] of guide.toString().matchAll(/\]\((\/[^)]+)\)/g)) {
      links.add(url.split("#")[0])
    }
  }
  assert.deepEqual(
    await read(folder + "llms-full.txt"),
    await read(folder + "standalone/llms-full.txt")
  )
  for (const link of links) {
    const target = new URL(folder + link.slice(1), project)
    if ((await stat(target)).isDirectory()) target.pathname += "/index.html"
    assert.ok((await stat(target)).isFile(), link)
  }
  console.log("PASS agent guide links", links.size)
  let installs = 0
  for (const framework of frameworkIds) {
    for (const id of Object.keys(standalone)) {
      const file =
        folder + "docs/components/" + framework + "/" + id + "/index.html"
      const html = (await read(file)).toString()
      const installation = html.slice(
        html.indexOf('id="installation"'),
        html.indexOf('id="usage"')
      )
      assert.match(installation, /role="tab"[^>]*>Command<\/button>/, file)
      assert.match(installation, /role="tab"[^>]*>Manual<\/button>/, file)
      const command = "npx spanui@latest add " + id
      assert.ok(installation.includes("<code>" + command + "</code>"), file)
      assert.ok(
        installation.includes(
          "<code>" + command + " -f " + framework + "</code>"
        ),
        file
      )
      assert.ok(
        installation.includes(
          framework === "html" ? "Copy HTML snippet" : "src/spanui/components/"
        ),
        file
      )
      installs++
    }
  }
  console.log(
    "PASS command and manual installation on",
    installs,
    "component pages"
  )
  for (const filename of files) {
    const name = filename.replaceAll("\\", "/")
    const file = folder + name
    if (name === "license.txt" || name === "docs/index.html") continue
    if (name.endsWith(".zip")) {
      for (const [path, bytes] of Object.entries(unzipSync(await read(file)))) {
        if (
          /^standalone\/(?:(?:react|svelte|angular|html)-)?(bloom-studio|fold-pdf)\.zip$/.test(
            name
          ) &&
          path === "LICENSE.md"
        )
          assert.deepEqual(Buffer.from(bytes), await read("LICENSE.md"))
        else check(bytes, file + "/" + path)
        entries++
      }
    } else if (/\.(?:js|css|html|json|txt|md)$/.test(name)) {
      check(await read(file), file)
    }
  }
}

assert.ok(entries > 0)
console.log(
  "PASS distribution branding",
  assets,
  "files including",
  entries,
  "archive entries"
)
