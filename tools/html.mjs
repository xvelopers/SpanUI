import { browserExamples } from "./browser-examples.mjs"
import { previewHead } from "./preview.mjs"
import assert from "node:assert/strict"
import { readFile, readdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { build } from "esbuild"
import { strToU8, zipSync } from "fflate"
import { componentIds } from "../components/catalog.ts"

const source = new URL("../components/html/", import.meta.url)
const read = (file) => readFile(new URL(file, source), "utf8")

// A classic script next to the root also works when opening the ZIP from disk.
// It initializes just this instance, without globals or a module loader.
async function browserScript(id, file) {
  const { outputFiles } = await build({
    stdin: {
      contents:
        'import { mount } from "./' +
        file +
        '"\nmount(document.currentScript.previousElementSibling)',
      resolveDir: fileURLToPath(source),
    },
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    target: "es2022",
    charset: "utf8",
    legalComments: "inline",
  })
  const code = outputFiles[0].text.replace(
    /^  \/\/ (?:.*\.(?:ts|js)|<stdin>)\r?\n/gm,
    ""
  )
  assert.doesNotMatch(code, /<\/script\b|\b(?:require|import)\s*\(/i, id)
  return code
}

function documentPage(title, head, body) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  ${head}
</head>
<body>
${body}
</body>
</html>
`
}

function preview(id, markup, css, script) {
  return documentPage(
    id + " · HTML",
    previewHead(id, { css }),
    '<main id="app">\n' + markup + script + "</main>"
  )
}

export async function publishHtml(destination, index) {
  const templates = new Map()
  const sources = await readdir(source)
  assert.deepEqual(
    sources.filter((file) => file.endsWith(".html")).sort(),
    componentIds.map((id) => id + ".html").sort(),
    "HTML sources must match the component catalog"
  )
  const styles = new Map(
    await Promise.all(
      componentIds.map(async (id) => [
        id,
        await read("../styles/" + id + ".css"),
      ])
    )
  )
  for (const id of componentIds) {
    const prefix = destination + "/html-" + id
    const markup = (await read(id + ".html")).trim() + "\n"
    assert.doesNotMatch(markup, /<(?:script|style|html|link)\b/i, id)
    const file = sources.find(
      (name) => name === id + ".js" || name === id + ".ts"
    )
    const js = file ? await browserScript(id, file) : ""
    const classes = new Set(
      [...(markup + js).matchAll(/\bui-([\w-]+)/g)].map((m) => m[1])
    )
    const dependencies = componentIds.filter(
      (name) => name !== id && classes.has(name)
    )
    const css =
      [...dependencies, id]
        .map((name) => styles.get(name).trim())
        .join("\n\n") + "\n"
    const script = js ? "<script>\n" + js + "</script>\n" : ""
    const code = "<style>\n" + css + "</style>\n\n" + markup + script
    const entry = id + ".html"
    const modular = documentPage(
      id,
      '<link rel="stylesheet" href="./' + id + '.css">',
      markup + (js ? '<script src="./' + id + '.js"></script>' : "")
    )
    const files = { [entry]: modular, [id + ".css"]: css }
    if (js) files[id + ".js"] = js
    const variants = browserExamples(id, markup, !!file)
    const api = {
      file: entry,
      files: Object.keys(files),
      javascript: Boolean(js),
      usage:
        "Paste the complete snippet in the page body or keep the files together and open " +
        entry +
        "." +
        (js ? " Keep the script immediately after the markup." : "") +
        (id === "color-picker"
          ? " Use data-variant for circle, swatch or inline. Change the hidden input to type=color for native mode."
          : ""),
      dependencies,
      examples: variants.map(({ title, suffix }) => ({ title, suffix })),
    }
    index[id].html = api
    templates.set(id, { markup, css, file, variants })
    const outputs = {
      ".html": preview(id, markup, css, script),
      ".txt": code,
      "-modular.txt": modular,
      "-css.txt": css,
      ...(js ? { "-js.txt": js } : {}),
      "-manifest.json": JSON.stringify(api),
      "-api.json": JSON.stringify(api),
      ".zip": zipSync(
        Object.fromEntries(
          Object.entries(files).map(([name, text]) => [name, strToU8(text)])
        )
      ),
    }
    const examples = []
    for (const { suffix, title, before, after, html, height } of variants) {
      const key = "--" + suffix
      const wrap = (behavior) => before + html + "\n" + behavior + after
      const snippet = "<style>\n" + css + "</style>\n\n" + wrap(script)
      const page = documentPage(
        id,
        '<link rel="stylesheet" href="./' + id + '.css">',
        wrap(js ? '<script src="./' + id + '.js"></script>' : "")
      )
      outputs[key + ".html"] = preview(id, wrap(script), css, "")
      outputs[key + ".txt"] = snippet
      outputs[key + "-standalone.txt"] = snippet
      outputs[key + "-modular.txt"] = page
      outputs[key + ".zip"] = zipSync(
        Object.fromEntries(
          Object.entries({ ...files, [entry]: page }).map(([name, value]) => [
            name,
            strToU8(value),
          ])
        )
      )
      examples.push({ suffix, title, height, code: page, parts: [id] })
    }
    outputs[".json"] = JSON.stringify(examples)
    await Promise.all(
      Object.entries(outputs).map(([suffix, data]) =>
        writeFile(prefix + suffix, data)
      )
    )
  }
  return templates
}
