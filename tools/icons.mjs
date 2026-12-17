import { renderIcons } from "./render-icons.mjs"
import { readFileSync } from "node:fs"
const read = (file) =>
  readFileSync(new URL("./icons/" + file, import.meta.url), "utf8").trim()
export const registry = JSON.parse(read("registry.json"))
export const licenses = Object.fromEntries(
  ["lucide", "tabler"].map((id) => [id, read(id + "-LICENSE")])
)
const localIcons = /^import\s*\{([^}]+)\}\s*from\s*["']\.\.?\/(?:spanui\/)?icons["'];?\s*$/gm
export function iconNames(code) {
  return [
    ...new Set(
      [...code.matchAll(localIcons)].flatMap(([, list]) =>
        list
          .split(",")
          .map((n) => n.trim())
          .filter(Boolean)
      )
    ),
  ].sort()
}
export const stripIcons = (code) => code.replace(localIcons, "")
export function iconModule(framework, names = Object.keys(registry)) {
  return renderIcons(framework, names, registry, licenses)
}
