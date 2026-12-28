#!/usr/bin/env node
import { parseArgs } from "node:util"
import {
  lstatSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  renameSync,
  unlinkSync,
} from "node:fs"
import { join, dirname } from "node:path"
import { spawnSync } from "node:child_process"
import { search } from "../../tools/mcp-search.mjs"
import {
  frameworks,
  isFramework,
  isAdapter,
} from "../../components/frameworks.ts"
import {
  layouts,
  layoutIds,
  uiFile,
  projectSuffix,
  splitFile,
  isDashboardWidget,
} from "../../components/layouts.ts"
import { loadIndex, preview, read } from "./registry.mjs"
import { themeEntry } from "./theme-entry.mjs"

const version = read("../package.json").version
const help = [
  "SpanUI " + version + "  https://spanui.com",
  "",
  "  spanui init                   Save spanui.json and connect the application theme",
  "  spanui add theme              Install the default theme and local Geist fonts",
  "  spanui add theme/breeze       Install or switch to a named preset",
  "  spanui list                   List component and layout IDs",
  "  spanui list themes            List available theme presets",
  "  spanui search <query>         Find components and layouts by name or intent",
  "  spanui view <id>              Inspect usage and examples, or print --source",
  "  spanui add <id> [id ...]      Copy component files and keep local edits",
  "  spanui add components         Install every component without layouts",
  "  spanui add layout/grid        Install a named React or Vue layout",
  "  spanui add layouts            Install all React or Vue layouts and widgets",
  "  spanui diff <id> [id ...]     Compare local files with the release using Git",
  "  spanui mcp                    Start the read-only MCP server over stdio",
  "",
  "  --framework, -f   react, vue, svelte, angular or html (auto-detected when possible)",
  "  --dir, -d         Root directory (default src/spanui, or spanui for HTML)",
  "  --split           Use components/ and layouts/ in a legacy directory",
  "  --no-theme        Only save configuration during init",
  "  --dry-run         Preview init or add without writing",
  "  --source          Print just the source with view",
  "  --help, -h        Show help",
  "  --version, -v     Show the version",
].join("\n")

function check(ok, message) {
  if (!ok) throw new Error(message)
}

function jsonFile(path) {
  if (!lstatSync(path, { throwIfNoEntry: false })) return {}
  check(lstatSync(path).isFile(), "Expected a regular file at " + path)
  const data = JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""))
  check(
    data && typeof data === "object" && !Array.isArray(data),
    "Invalid " + path
  )
  return data
}

function detect() {
  const pkg = jsonFile("package.json")
  const deps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
    ...pkg.peerDependencies,
  }
  const matches = ["react", "vue", "svelte", "angular"].filter((id) =>
    Object.hasOwn(deps, id === "angular" ? "@angular/core" : id)
  )
  if (matches.length === 1) return matches[0]
  if (
    !matches.length &&
    lstatSync("index.html", { throwIfNoEntry: false })?.isFile()
  )
    return "html"
}

function destination(dir) {
  check(
    typeof dir === "string" && dir.trim() && !/^[\\/]|[:\x00-\x1f]/.test(dir),
    "Use a relative project directory."
  )
  const parts = dir.split(/[\\/]/).filter((p) => p && p !== ".")
  let current = "."
  for (const part of parts) {
    check(
      !/[. ]$/.test(part) && !/^(?:\.git|node_modules)$/i.test(part),
      "Unsafe directory " + part
    )
    current = join(current, part)
    const stat = lstatSync(current, { throwIfNoEntry: false })
    check(
      !stat || stat.isDirectory(),
      "Expected a directory without symlinks at " + current
    )
  }
  return parts.join("/") || "."
}

function inspect(file, source, replace) {
  const stat = lstatSync(file, { throwIfNoEntry: false })
  check(
    !stat || stat.isFile(),
    "Expected a regular file without symlinks at " + file
  )
  if (!stat) return { file, source, status: "create" }
  const contents = readFileSync(file)
  if (contents.equals(Buffer.from(source)))
    return { file, source, status: "unchanged" }
  const previous = contents.toString("utf8")
  if (replace?.(previous)) return { file, source, previous, status: "update" }
  return { file, source, status: "conflict" }
}

function updateFile({ file, previous, source }) {
  const stat = lstatSync(file)
  check(
    stat.isFile() &&
      stat.nlink === 1 &&
      readFileSync(file, "utf8") === previous,
    "Expected an unchanged regular file at " + file
  )
  const temp = file + ".spanui-" + process.pid
  writeFileSync(temp, source, { flag: "wx", mode: stat.mode })
  try {
    renameSync(temp, file)
  } catch (error) {
    unlinkSync(temp)
    throw error
  }
}

function apply(plan, dry) {
  for (const { file, status } of plan)
    console.log((dry ? "preview " : "") + status, file)
  check(
    !plan.some((p) => p.status === "conflict"),
    "Local changes preserved. Nothing written. Check the conflicting paths or choose another folder."
  )
  for (const { file, status } of plan) {
    if (status === "update")
      check(lstatSync(file).nlink === 1, "Cannot edit a linked file at " + file)
  }
  if (dry) return
  for (const { file, source, status } of plan) {
    if (status !== "create") continue
    const parent = dirname(file)
    mkdirSync(parent, { recursive: true })
    writeFileSync(file, source, { flag: "wx" })
  }
  for (const item of plan) if (item.status === "update") updateFile(item)
}

function installTheme(framework, dir, requested) {
  const { themes, assets } = read("themes.json")
  const file = join(dir, "theme.css")
  const names = Object.keys(themes)
  const known = (css) => names.find((key) => themes[key].css === css)
  const current = lstatSync(file, { throwIfNoEntry: false })
  check(!current || current.isFile(), "Expected a regular file at " + file)
  const old = current && known(readFileSync(file, "utf8"))
  // Re-running init should keep the selected preset. Only an explicit theme
  // command may switch a stylesheet that still matches a bundled preset.
  const name = requested ?? old ?? "default"
  check(
    Object.hasOwn(themes, name),
    "Unknown theme " + name + ". Run spanui list themes."
  )
  const { css, faces } = themes[name]
  const plan = [inspect(file, css, known)]
  destination(join(dir, "fonts"))
  const previous = old && themes[old].faces[0]
  for (const face of faces) {
    plan.push(
      inspect(join(dir, face.path), Buffer.from(assets[face.src], "base64"))
    )
    const license = inspect(
      join(dir, face.licensePath),
      assets[face.license],
      (text) =>
        previous &&
        face.licensePath === previous.licensePath &&
        text === assets[previous.license]
    )
    // Keep the license for a previously installed font when switching styles.
    if (license.status === "update") {
      const archive = previous.path.replace(/\.woff2$/, "-license.txt")
      if (!faces.some((f) => f.licensePath === archive))
        plan.push(inspect(join(dir, archive), license.previous))
    }
    plan.push(license)
  }
  const entry = themeEntry(framework, file, { destination, jsonFile })
  if (entry) plan.push(entry)
  return plan
}

function diff({ file, source, status }) {
  if (status !== "conflict")
    return console.log(status === "create" ? "missing" : status, file)
  const result = spawnSync(
    "git",
    ["diff", "--no-index", "--no-ext-diff", "--no-textconv", "--", file, "-"],
    { input: source, stdio: ["pipe", "inherit", "inherit"] }
  )
  check(
    result.status === 0 || result.status === 1,
    "Could not compare " + file + ". Check that Git is installed."
  )
}

async function main() {
  const {
    values: opts,
    positionals: [cmd, ...args],
  } = parseArgs({
    allowPositionals: true,
    options: {
      framework: { type: "string", short: "f" },
      dir: { type: "string", short: "d" },
      "dry-run": { type: "boolean" },
      split: { type: "boolean" },
      "no-theme": { type: "boolean" },
      source: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  })
  if (opts.version) return console.log(version)
  if (opts.help || !cmd || cmd === "help") return console.log(help)
  if (cmd === "mcp") {
    check(!args.length && !Object.keys(opts).length, "Usage: spanui mcp")
    await import("./mcp.mjs")
    return
  }
  check(
    ["init", "list", "search", "view", "add", "diff"].includes(cmd),
    "Unknown command. Run spanui --help."
  )
  const dry = opts["dry-run"]
  check(!opts["no-theme"] || cmd === "init", "Use --no-theme with init.")
  check(
    !dry || ["init", "add"].includes(cmd),
    "Use --dry-run with init or add."
  )
  check(!opts.source || cmd === "view", "Use --source with view.")
  check(
    opts.dir === undefined || ["init", "add", "diff"].includes(cmd),
    "Use --dir with init, add or diff."
  )
  const config = jsonFile("spanui.json")
  const framework =
    opts.framework ??
    config.framework ??
    detect() ??
    (["list", "search"].includes(cmd) ? "react" : undefined)
  check(
    isFramework(framework),
    "Select --framework react, vue, svelte, angular or html."
  )
  const defaultDir = framework === "html" ? "spanui" : "src/spanui"
  const dir = destination(opts.dir ?? config.dir ?? defaultDir)
  // Older config files saved a directory without a split field for flat installs.
  const split = opts.split || (config.split ?? !config.dir)
  check(
    typeof split === "boolean",
    "Expected a boolean split setting in spanui.json."
  )
  if (cmd === "init") {
    check(!args.length, "Usage: spanui init --framework vue")
    return apply(
      [
        inspect(
          "spanui.json",
          JSON.stringify(
            {
              framework,
              dir,
              ...((split || config.split === false) && { split }),
            },
            null,
            2
          ) + "\n"
        ),
        ...(opts["no-theme"] ? [] : installTheme(framework, dir)),
      ],
      dry
    )
  }
  const components = loadIndex()
  const index = { ...components }
  if (isAdapter(framework)) {
    for (const { slug, title, name } of layouts) {
      const base = split ? splitFile(slug) : uiFile(slug)
      const file = base + "." + frameworks[framework].extension
      const path = "./" + base
      index[slug] = {
        description:
          title +
          (isDashboardWidget(slug)
            ? " · SpanUI dashboard widget"
            : " · SpanUI layout"),
        usage: "Save as " + dir + "/" + file,
        [framework]: {
          file,
          import:
            framework === "vue"
              ? `import ${name} from "${path}.vue"`
              : `import { ${name} } from "${path}"`,
          examples: [],
        },
      }
    }
  }
  if (cmd === "list") {
    if (args.length === 1 && args[0] === "themes")
      return console.log(
        Object.keys(read("themes.json").themes)
          .map((name) => "theme/" + name)
          .sort()
          .join("\n")
      )
    check(!args.length, "Usage: spanui list [themes]")
    return console.log(Object.keys(index).sort().join("\n"))
  }
  if (cmd === "search") {
    const query = args.join(" ").trim()
    check(query, "Usage: spanui search <query>")
    const hits = search(index, {
      query,
      kind: "component",
      framework,
      limit: 10,
    })
    if (!hits.length) return console.log("No matches. Run spanui list.")
    for (const hit of hits) console.log(hit.name + "  " + hit.description)
    return
  }
  check(
    args.length && (cmd !== "view" || args.length === 1),
    "Usage: spanui " + cmd + " <component>"
  )
  const ids = new Set()
  let theme
  for (const arg of args) {
    if (arg === "theme" || arg.startsWith("theme/")) {
      check(
        cmd === "add" && theme === undefined,
        "Use spanui add with one theme at a time."
      )
      theme = arg === "theme" ? "default" : arg.slice(6).toLowerCase()
    } else if (arg === "components") {
      check(cmd !== "view", "Use view <component> for one component.")
      for (const id of Object.keys(components)) ids.add(id)
    } else if (arg === "layouts" || arg.startsWith("layout/")) {
      check(isAdapter(framework), "Layouts require React or Vue.")
      if (arg === "layouts") {
        check(cmd !== "view", "Use view layout/<id> for one layout.")
        for (const id of layoutIds) ids.add(id)
      } else {
        const id = arg.slice("layout/".length)
        check(
          layoutIds.includes(id),
          "Unknown layout " + id + ". Run spanui list."
        )
        ids.add(id)
      }
    } else ids.add(arg)
  }
  // Set iteration visits transitive dependencies exactly once.
  if (isAdapter(framework) && cmd !== "view") {
    const layouts = JSON.parse(preview(framework + "-layouts.json"))
    for (const id of ids) {
      if (!Object.hasOwn(index, id)) continue
      const dependencies = layoutIds.includes(id)
        ? layouts[id]
        : JSON.parse(preview(framework + "-" + id + "-manifest.json"))
            .dependencies
      for (const dependency of dependencies) ids.add(dependency)
    }
  }
  const entries = [...ids].map((id) => {
    check(
      Object.hasOwn(index, id),
      "Unknown component " + id + ". Run spanui search or spanui list."
    )
    const item = index[id]
    const api = { ...item[framework] }
    if (split && !layoutIds.includes(id)) {
      api.file = splitFile(id) + "." + frameworks[framework].extension
      if (api.import)
        api.import = api.import.replace('from "./', 'from "./components/')
    }
    const key = framework + "-" + id
    let source = preview(
      key + (isAdapter(framework) ? projectSuffix(id) : ".txt")
    )
    if (!split && isAdapter(framework)) {
      // Legacy widgets live beside their dependencies at the root.
      if (isDashboardWidget(id))
        source = source
          .replaceAll('from "../components/', 'from "./')
          .replaceAll('from "../icons"', 'from "./icons"')
      else if (layoutIds.includes(id))
        source = source.replaceAll('from "../components/', 'from "../')
      else source = preview(key + "-modular.txt")
    }
    return { id, item, api, source }
  })
  if (cmd === "view") {
    const { id, item, api, source } = entries[0]
    if (opts.source) return process.stdout.write(source)
    console.log(dir + "/" + api.file, "·", framework)
    console.log(item.description)
    console.log(api.usage ?? item.usage)
    if (api.import) {
      const base = framework === "angular" ? "../spanui/" : "./spanui/"
      console.log(
        dir === defaultDir
          ? api.import.replace('from "./', 'from "' + base)
          : api.import
      )
    }
    if (api.examples.length)
      console.log("Examples", api.examples.map((ex) => ex.suffix).join(", "))
    const section = layoutIds.includes(id) ? "layouts" : "components"
    console.log(
      "https://spanui.com/docs/" + section + "/" + framework + "/" + id
    )
    return
  }
  const plan = entries.map(({ api, source }) => {
    const file = join(dir, api.file)
    destination(dirname(file))
    return inspect(file, source)
  })
  if (
    isAdapter(framework) &&
    entries.some(({ source }) => /from "\.\.?\/icons"/.test(source))
  ) {
    plan.push(inspect(join(dir, "icons.ts"), preview(framework + "-icons.ts")))
  }
  if (cmd === "diff") return plan.forEach(diff)
  if (theme !== undefined) plan.push(...installTheme(framework, dir, theme))
  apply(plan, dry)
}

main().catch((error) => {
  console.error("spanui: " + error.message)
  process.exitCode = 1
})
