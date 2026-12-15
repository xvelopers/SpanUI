#!/usr/bin/env node
import { parseArgs } from "node:util"
import { lstatSync, readFileSync, mkdirSync, writeFileSync } from "node:fs"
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
  isDashboardWidget,
} from "../../components/layouts.ts"
import { loadIndex, preview, read } from "./registry.mjs"

const version = read("../package.json").version
const help = [
  "SpanUI " + version + "  https://spanui.com",
  "",
  "  spanui init                   Save the framework and folder in spanui.json",
  "  spanui list                   List component and layout IDs",
  "  spanui search <query>         Find components and layouts by name or intent",
  "  spanui view <id>              Inspect usage and examples, or print --source",
  "  spanui add <id> [id ...]      Copy standalone files and keep local edits",
  "  spanui diff <id> [id ...]     Compare local files with the release using Git",
  "  spanui mcp                    Start the read-only MCP server over stdio",
  "",
  "  --framework, -f   react, vue, svelte, angular or html (auto-detected when possible)",
  "  --dir, -d         Destination inside the current project",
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

function inspect(file, source) {
  const stat = lstatSync(file, { throwIfNoEntry: false })
  check(
    !stat || stat.isFile(),
    "Expected a regular file without symlinks at " + file
  )
  const status = !stat
    ? "create"
    : readFileSync(file, "utf8") === source
      ? "unchanged"
      : "conflict"
  return { file, source, status }
}

function apply(plan, dry) {
  for (const { file, status } of plan)
    console.log((dry ? "preview " : "") + status, file)
  check(
    !plan.some((p) => p.status === "conflict"),
    "Local changes preserved. Nothing written. Compare with spanui diff or choose another folder."
  )
  if (dry) return
  for (const { file, source, status } of plan) {
    if (status !== "create") continue
    const parent = dirname(file)
    mkdirSync(parent, { recursive: true })
    writeFileSync(file, source, { flag: "wx" })
  }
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
  const dir = destination(
    opts.dir ??
      config.dir ??
      (framework === "html" ? "ui" : "src/components/ui")
  )
  if (cmd === "init") {
    check(!args.length, "Usage: spanui init --framework vue")
    return apply(
      [
        inspect(
          "spanui.json",
          JSON.stringify({ framework, dir }, null, 2) + "\n"
        ),
      ],
      dry
    )
  }
  const index = { ...loadIndex() }
  if (isAdapter(framework)) {
    for (const { slug, title, name } of layouts) {
      const file = uiFile(slug + "." + frameworks[framework].extension)
      const path = "./" + uiFile(slug)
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
    check(!args.length, "Usage: spanui list")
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
  const entries = [...new Set(args)].map((id) => {
    check(
      Object.hasOwn(index, id),
      "Unknown component " + id + ". Run spanui search or spanui list."
    )
    const item = index[id]
    const api = item[framework]
    const source = preview(framework + "-" + id + ".txt")
    return { id, item, api, source }
  })
  if (cmd === "view") {
    const { id, item, api, source } = entries[0]
    if (opts.source) return process.stdout.write(source)
    console.log(api.file, "·", framework)
    console.log(item.description)
    console.log(api.usage ?? item.usage)
    if (api.import) console.log(api.import)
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
  if (cmd === "diff") return plan.forEach(diff)
  apply(plan, dry)
}

main().catch((error) => {
  console.error("spanui: " + error.message)
  process.exitCode = 1
})
