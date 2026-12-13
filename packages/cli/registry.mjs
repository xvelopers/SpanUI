import { readFileSync } from "node:fs"

export const read = (name) =>
  JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"))
let index, sources, extra
export const loadIndex = () => (index ??= read("index.json"))
export function preview(name) {
  sources ??= read("sources.json")
  const base = name.replace(/-standalone\.txt$/, ".txt")
  if (Object.hasOwn(sources, base)) return sources[base]
  extra ??= read("extra.json")
  if (Object.hasOwn(extra, name)) return extra[name]
  throw new Error("Missing file in SpanUI package " + name)
}
