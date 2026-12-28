import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

const root = new URL("../components/", import.meta.url)
const read = (path) => readFile(new URL(path, root), "utf8")

// Vite can lower light-dark() to variables initialized only by a global
// color-scheme declaration. Component-only installs have no such declaration.
// Tell the CSS compiler to preserve native colors in supported browsers.
export function nativeColors(css) {
  return css.includes("light-dark(")
    ? "@supports (color: light-dark(black, white)) {\n" + css + "\n}\n"
    : css
}

// The site uses Vite's raw CSS imports and Vue supports external style blocks.
// Downloads embed the same stylesheet in both standalone and modular files.
async function inlineStyles(framework, file, source) {
  const id = file.split(".")[0]
  const path = "../styles/" + id + ".css"
  const css = await read("styles/" + id + ".css")
  assert.ok(css.trim(), "Empty stylesheet for " + file)
  assert.doesNotMatch(css, /<\/style\b/i)
  if (framework === "react") {
    const statement = 'import css from "' + path + '?raw"'
    assert.ok(
      source.includes(statement),
      "Missing stylesheet import in " + file
    )
    const escaped = css.replace(/\\|`|\$\{/g, "\\$&")
    source = source.replace(
      statement,
      () => "const css = /* CSS */ `\n" + escaped + "`"
    )
    if (id === "calendar") {
      const select = await read("styles/select.css")
      const importSelect = 'import selectCss from "../styles/select.css?raw"'
      assert.ok(source.includes(importSelect), "Missing Select stylesheet in " + file)
      const escapedSelect = select.replace(/\\|`|\$\{/g, "\\$&")
      source = source.replace(
        importSelect,
        () => "const selectCss = /* CSS */ `\n" + escapedSelect + "`"
      )
    }
    return source
  }
  if (framework === "vue") {
    const block = '<style src="' + path + '"></style>'
    assert.ok(source.includes(block), "Missing stylesheet in " + file)
    source = source.replace(block, () => "<style>\n" + nativeColors(css) + "</style>")
    if (id === "calendar") {
      const select = await read("styles/select.css")
      const selectBlock = '<style src="../styles/select.css"></style>'
      assert.ok(source.includes(selectBlock), "Missing Select stylesheet in " + file)
      source = source.replace(
        selectBlock,
        () => "<style>\n" + nativeColors(select) + "</style>"
      )
    }
    return source
  }
  throw Error("Missing stylesheet adapter for " + framework)
}

// Core modules use named imports without aliases. Keep helpers private in the
// copy unless the adapter explicitly re-exports a public API, such as toast.
const coreImport =
  /^import \{([^}]+)\} from "\.\.\/core\/([\w-]+)"(?:\r?\nexport \{ ([\w, ]+) \})?$/m
const localImport = /^import \{([^}]+)\} from "\.\/([\w-]+)"\r?\n\s*/
const names = (list) =>
  list
    .split(",")
    .map((s) => s.trim().replace(/^type /, ""))
    .filter(Boolean)

export async function componentSource(framework, file) {
  let source = await read(framework + "/" + file)
  for (let match; (match = source.match(coreImport)); ) {
    const [, imports, id, exported = ""] = match
    const helper = await inlineBehavior(id, names(imports), names(exported))
    source = source.replace(match[0], () => helper)
  }
  assert.doesNotMatch(
    source,
    /\.\.\/core\//,
    "Unsupported core import in " + file
  )
  return inlineStyles(framework, file, source)
}

export async function inlineBehavior(id, imports, exported = [], parents = []) {
  assert.ok(!parents.includes(id), "Circular behavior import: " + id)
  let source = (await read("core/" + id + ".ts")).trimEnd()
  const dependency = source.match(localImport)
  if (dependency) source = source.slice(dependency[0].length)
  assert.doesNotMatch(source, /^import\b/m, "Unsupported dependency in " + id)
  const available = new Set()
  const body = source.replace(
    /^export (function|const|type) (\w+)/gm,
    (all, kind, name) => {
      available.add(name)
      return exported.includes(name) ? all : kind + " " + name
    }
  )
  for (const name of [...imports, ...exported])
    assert.ok(available.has(name), "Missing " + name + " in " + id)
  if (!dependency) return body
  const nested = await inlineBehavior(
    dependency[2],
    names(dependency[1]),
    [],
    [...parents, id]
  )
  return nested + "\n\n" + body
}
