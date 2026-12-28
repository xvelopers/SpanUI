import { parse } from "@babel/parser"
import { parse as parseHTML } from "parse5"
import { lstatSync, readFileSync } from "node:fs"
import { dirname, relative, resolve } from "node:path"

const modules = (...paths) =>
  paths.flatMap((name) =>
    ["ts", "tsx", "js", "jsx", "mjs", "mts"].map((ext) => name + "." + ext)
  )

function candidates(framework, deps, jsonFile) {
  if (framework === "html") return ["index.html"]
  if (framework === "angular") {
    const { projects } = jsonFile("angular.json")
    if (!projects) return ["src/styles.css", "src/styles.scss"]
    const apps = Object.values(projects).filter(
      (p) => p.projectType !== "library"
    )
    if (apps.length !== 1) return []
    const styles = (apps[0].architect ?? apps[0].targets)?.build?.options
      ?.styles
    if (!Array.isArray(styles)) return []
    return styles
      .map((s) => (typeof s === "string" ? s : s?.inject !== false && s?.input))
      .filter(
        (s) =>
          typeof s === "string" &&
          /\.s?css$/i.test(s) &&
          !s.includes("node_modules/")
      )
  }
  if (framework === "react" && deps.next)
    return modules(
      "app/layout",
      "src/app/layout",
      "pages/_app",
      "src/pages/_app"
    )
  if (framework === "svelte" && deps["@sveltejs/kit"])
    return ["src/routes/+layout.svelte"]
  return modules("src/main", "src/index", "main", "index")
}

function moduleImport(code, file, path, newline) {
  // Parse before editing so directives, shebangs and commented imports survive.
  const program = parse(code, {
    sourceType: "module",
    plugins: ["typescript", ...(/\.[cm]?ts$/.test(file) ? [] : ["jsx"])],
  }).program
  const imported = program.body.some((node) => {
    if (node.type !== "ImportDeclaration") return false
    const spec = node.source.value
    const target = resolve(dirname(file), path)
    if (spec.startsWith(".")) return resolve(dirname(file), spec) === target
    if (spec.startsWith("@/"))
      return [resolve("src", spec.slice(2)), resolve(spec.slice(2))].includes(
        target
      )
    if (spec.startsWith("$lib/"))
      return resolve("src/lib", spec.slice(5)) === target
    return false
  })
  if (imported) return code
  const offset = program.body[0]?.start ?? code.length
  const prefix = code.slice(0, offset)
  const breakLine = prefix && !prefix.endsWith("\n") ? newline : ""
  return (
    prefix +
    breakLine +
    "import " +
    JSON.stringify(path) +
    newline +
    code.slice(offset)
  )
}

function connect(text, file, path, framework) {
  const nl = text.includes("\r\n") ? "\r\n" : "\n"
  if (framework === "html") {
    const html = parseHTML(text, {
      sourceCodeLocationInfo: true,
    }).childNodes.find((n) => n.tagName === "html")
    const head = html?.childNodes.find((n) => n.tagName === "head")
    const end = head?.sourceCodeLocation?.endTag
    if (!head || head.childNodes.some((n) => n.tagName === "base")) return
    const href = path.split("/").map(encodeURIComponent).join("/")
    const exists = head.childNodes.some(
      (n) =>
        n.tagName === "link" &&
        n.attrs.some(
          (a) => a.name === "rel" && a.value.toLowerCase() === "stylesheet"
        ) &&
        n.attrs.some(
          (a) =>
            a.name === "href" &&
            [href.slice(2), path.slice(2)].includes(
              a.value.replace(/^\.\//, "")
            )
        )
    )
    if (exists) return text
    const link = '<link rel="stylesheet" href="' + href + '">'
    if (!end) {
      const start = html.sourceCodeLocation?.startTag?.endOffset
      if (start == null || head.sourceCodeLocation || head.childNodes.length)
        return
      return (
        text.slice(0, start) +
        nl +
        "<head>" +
        link +
        "</head>" +
        nl +
        text.slice(start)
      )
    }
    return (
      text.slice(0, end.startOffset) + link + nl + text.slice(end.startOffset)
    )
  }
  if (framework === "angular") {
    const imports = text.matchAll(
      /^\s*@import\s+(?:url\(\s*)?["']([^"']+)["']/gm
    )
    if (
      [...imports].some(
        (m) => resolve(dirname(file), m[1]) === resolve(dirname(file), path)
      )
    )
      return text
    // Do not insert before Sass module directives.
    if (/^\s*@(use|forward)\b/m.test(text)) return
    const start = text.match(/^@charset\s+["'][^"']+["'];\s*/i)?.[0].length ?? 0
    return (
      text.slice(0, start) + '@import "' + path + '";' + nl + text.slice(start)
    )
  }
  if (file.endsWith(".svelte")) {
    const scripts = [
      ...text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi),
    ]
    if (scripts.length !== (text.match(/<script\b/gi) ?? []).length) return
    const instances = scripts.filter((m) => !/\bmodule\b/.test(m[1]))
    if (!instances.length)
      return (
        "<script>" +
        nl +
        "import " +
        JSON.stringify(path) +
        nl +
        "</script>" +
        nl +
        text
      )
    const [instance] = instances
    if (
      instances.length !== 1 ||
      /\bsrc\s*=/.test(instance[1]) ||
      text.slice(0, instance.index).lastIndexOf("<!--") >
        text.slice(0, instance.index).lastIndexOf("-->")
    )
      return
    const start = instance.index + instance[0].indexOf(">") + 1
    const code = moduleImport(instance[2], "script.ts", path, nl)
    return text.slice(0, start) + code + text.slice(start + instance[2].length)
  }
  return moduleImport(text, file, path, nl)
}

export function themeEntry(framework, css, { destination, jsonFile }) {
  const pkg = jsonFile("package.json")
  const deps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
    ...pkg.peerDependencies,
  }
  const paths = candidates(framework, deps, jsonFile)
  if (paths.some((file) => resolve(file) === resolve(css))) return
  const found = paths.filter((file) => {
    destination(dirname(file))
    return lstatSync(file, { throwIfNoEntry: false })?.isFile()
  })
  const file = found.length === 1 ? found[0] : undefined
  const target =
    file ??
    paths[0] ??
    (framework === "angular" ? "src/styles.css" : "src/main.ts")
  const rel = relative(dirname(target), css).replaceAll("\\", "/")
  const path = rel.startsWith("../") ? rel : "./" + rel
  if (/["'?#<>\r\n]/.test(path))
    throw Error("Unsupported stylesheet path " + path)
  if (
    !file &&
    target === "src/routes/+layout.svelte" &&
    lstatSync("src/routes", { throwIfNoEntry: false })?.isDirectory() &&
    !lstatSync(target, { throwIfNoEntry: false })
  ) {
    const source = [
      "<script>",
      "  import " + JSON.stringify(path),
      "  let { children } = $props()",
      "</script>",
      "",
      "{@render children()}",
      "",
    ].join("\n")
    return { file: target, source, status: "create" }
  }
  if (file) {
    const previous = readFileSync(file, "utf8")
    const bom = previous.startsWith("\uFEFF") ? "\uFEFF" : ""
    let next
    try {
      if (!/[\0\uFFFD]/.test(previous))
        next = connect(previous.slice(bom.length), file, path, framework)
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error
    }
    if (next != null) {
      const source = bom + next
      return {
        file,
        previous,
        source,
        status: source === previous ? "unchanged" : "update",
      }
    }
  }
  const snippet =
    framework === "html"
      ? '<link rel="stylesheet" href="' + path + '">'
      : framework === "angular"
        ? '@import "' + path + '";'
        : "import " + JSON.stringify(path)
  console.log(
    "No unambiguous entry to edit. Load " +
      css +
      " once in your app (example for " +
      target +
      "): " +
      snippet
  )
}
