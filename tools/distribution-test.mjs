import assert from "node:assert/strict"
import { readFile, readdir } from "node:fs/promises"
import { unzipSync } from "fflate"
import { upstreamName } from "./branding.mjs"

const project = new URL("../", import.meta.url)
const read = (file) => readFile(new URL(file, project))
let assets = 0
let entries = 0

function check(bytes, file) {
  assert.ok(!upstreamName.test(Buffer.from(bytes).toString("utf8")), file)
  assets++
}

for (const file of ["package-lock.json", "dist/client/llms.txt"]) {
  check(await read(file), file)
}
for (const folder of ["dist/client/"]) {
  const files = await readdir(new URL(folder, project), { recursive: true })
  for (const name of files) {
    const file = folder + name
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
