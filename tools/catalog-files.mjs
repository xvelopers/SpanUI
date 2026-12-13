import { readFile } from "node:fs/promises"

export function preview(path) {
  return readFile(
    new URL("../public/standalone/" + path, import.meta.url),
    "utf8"
  )
}

export async function loadIndex() {
  return JSON.parse(
    await readFile(
      new URL("./fixtures/mcp-index.json", import.meta.url),
      "utf8"
    )
  )
}
