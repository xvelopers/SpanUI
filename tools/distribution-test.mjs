import assert from "node:assert/strict"
import { readFile, readdir } from "node:fs/promises"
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
  for (const filename of files) {
    const name = filename.replaceAll("\\", "/")
    const file = folder + name
    if (name === "license.txt" || name === "docs/index.html") continue
    if (name.endsWith(".zip")) {
      for (const [path, bytes] of Object.entries(unzipSync(await read(file)))) {
        check(bytes, file + "/" + path)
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
