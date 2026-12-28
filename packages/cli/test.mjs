import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import {
  mkdtempSync,
  writeFileSync,
  readFileSync,
  existsSync,
  mkdirSync,
  symlinkSync,
  rmSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { decode, styles, themeBundle } from "../../src/lib/create-theme.ts"
import { componentIds } from "../../components/catalog.ts"
import { layoutIds } from "../../components/layouts.ts"
import {
  frameworkIds,
  frameworks,
  isAdapter,
} from "../../components/frameworks.ts"

const cwd = mkdtempSync(join(tmpdir(), "spanui-cli-"))
const local = (path) => join(cwd, path)
const write = (name, body) => writeFileSync(local(name), body)
const read = (name) => readFileSync(local(name), "utf8")
const cli = local("node_modules/spanui/dist/cli.mjs")
function run(args, fail = false, folder = cwd) {
  const result = spawnSync(process.execPath, args, {
    cwd: folder,
    encoding: "utf8",
    timeout: 120000,
  })
  assert.ifError(result.error)
  assert.equal(
    result.status,
    fail ? 1 : 0,
    (result.stderr + result.stdout).slice(-1000)
  )
  return result.stdout + result.stderr
}
const invoke = (...args) => run([cli, ...args])
const reject = (...args) => run([cli, ...args], true)
const npm = (...args) => run([process.env.npm_execpath, ...args])
try {
  const pkg = JSON.parse(readFileSync("packages/cli/package.json"))
  const tarball = resolve(pkg.name + "-" + pkg.version + ".tgz")
  const [packed] = JSON.parse(
    npm(
      "pack",
      resolve("packages/cli"),
      "--pack-destination",
      resolve("."),
      "--json",
      "--ignore-scripts"
    )
  )
  assert.equal(packed.filename, pkg.name + "-" + pkg.version + ".tgz")
  assert.deepEqual(
    packed.files.map((f) => f.path).sort(),
    [
      "LICENSE.md",
      "README.md",
      "package.json",
      "dist/cli.mjs",
      "dist/mcp.mjs",
      "dist/icons/lucide-LICENSE",
      "dist/icons/tabler-LICENSE",
      "dist/icons/registry.json",
      "dist/index.json",
      "dist/themes.json",
      "dist/sources.json",
      "dist/extra.json",
    ].sort()
  )
  write("package.json", '{"private":true}')
  npm(
    "install",
    "--offline",
    "--no-audit",
    "--no-fund",
    "--ignore-scripts",
    "--no-save",
    tarball
  )
  assert.equal(
    npm("exec", "--offline", "--", "spanui", "--version").trim(),
    pkg.version
  )
  console.log("PASS installed", packed.filename, packed.size, "bytes")
  const presets = invoke("list", "themes").trim().split(/\r?\n/)
  assert.equal(presets.length, styles.length)
  assert.ok(presets.includes("theme/liquid-glass"))
  for (const [deps, entry, code, statement] of [
    [
      { react: "19" },
      "src/main.tsx",
      '"use client";\r\nconst app = <div />\r\n',
      'import "./spanui/theme.css"',
    ],
    [
      { react: "19", next: "16" },
      "app/layout.tsx",
      "export default () => <html />",
      'import "../src/spanui/theme.css"',
    ],
    [
      { react: "19", next: "16" },
      "src/pages/_app.jsx",
      "export default function App() {}",
      'import "../spanui/theme.css"',
    ],
    [
      { vue: "3" },
      "src/main.js",
      'import {createApp} from "vue"\n',
      'import "./spanui/theme.css"',
    ],
    [
      { svelte: "5" },
      "src/main.ts",
      "const value: number = 1",
      'import "./spanui/theme.css"',
    ],
    [
      { svelte: "5", "@sveltejs/kit": "2" },
      "src/routes/+layout.svelte",
      '<script lang="ts">\nlet {children} = $props()\n</script>\n{@render children()}',
      'import "../spanui/theme.css"',
    ],
    [
      { "@angular/core": "20" },
      "src/styles.css",
      "body { color: red; }\n",
      '@import "./spanui/theme.css";',
    ],
    [
      {},
      "index.html",
      "<html><head><title>Home</title></head><body></body></html>",
      '<link rel="stylesheet" href="./spanui/theme.css">',
    ],
  ]) {
    const root = mkdtempSync(local("theme-"))
    const file = join(root, entry)
    const dir = join(root, entry === "index.html" ? "spanui" : "src/spanui")
    const css = join(dir, "theme.css")
    const invokeHere = (...args) => run([cli, ...args], false, root)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, code)
    writeFileSync(
      join(root, "package.json"),
      JSON.stringify({ dependencies: deps })
    )
    invokeHere("add", "button")
    assert.equal(readFileSync(file, "utf8"), code)
    assert.ok(!existsSync(css))
    invokeHere("init", "--no-theme")
    assert.ok(!existsSync(css))
    assert.match(invokeHere("init", "--dry-run"), /preview update/)
    assert.ok(!existsSync(css))
    assert.equal(readFileSync(file, "utf8"), code)
    invokeHere("init")
    const connected = readFileSync(file, "utf8")
    assert.equal(connected.split(statement).length, 2, entry)
    if (entry === "src/main.tsx")
      assert.ok(connected.startsWith('"use client";\r\n' + statement + "\r\n"))
    assert.equal(readFileSync(css, "utf8"), themeBundle(decode("Default")).css)
    assert.deepEqual(
      readFileSync(join(dir, "fonts/geist.woff2")),
      readFileSync("public/standalone/geist-latin-wght-normal.woff2")
    )
    assert.doesNotMatch(invokeHere("init"), /update|create/)
    assert.equal(readFileSync(file, "utf8"), connected)
    if (entry === "src/main.js") {
      writeFileSync(file, 'import "@/spanui/theme.css"\n' + code)
      assert.doesNotMatch(invokeHere("init"), /update|create/)
      writeFileSync(file, connected)
      invokeHere("add", "theme/breeze")
      const breeze = themeBundle(decode("Breeze"))
      assert.equal(readFileSync(css, "utf8"), breeze.css)
      for (const face of breeze.faces)
        assert.deepEqual(
          readFileSync(join(dir, face.path)),
          readFileSync("public" + face.src)
        )
      assert.doesNotMatch(invokeHere("init"), /update|create/)
      invokeHere("add", "theme")
      assert.equal(readFileSync(file, "utf8"), connected)
      writeFileSync(css, "/* edited theme */")
      assert.match(
        run([cli, "add", "theme/compact", "badge"], true, root),
        /conflict/
      )
      assert.equal(readFileSync(css, "utf8"), "/* edited theme */")
      assert.ok(!existsSync(join(dir, "components/badge.vue")))
      assert.match(
        run([cli, "add", "theme/unknown"], true, root),
        /Unknown theme/
      )
      writeFileSync(join(root, "src/index.ts"), "")
      assert.match(
        invokeHere("add", "theme", "-d", "src/custom"),
        /No unambiguous entry/
      )
      assert.equal(readFileSync(file, "utf8"), connected)
    }
  }
  const kit = mkdtempSync(local("kit-"))
  mkdirSync(join(kit, "src/routes"), { recursive: true })
  writeFileSync(
    join(kit, "package.json"),
    '{"devDependencies":{"@sveltejs/kit":"2","svelte":"5"}}'
  )
  run([cli, "init"], false, kit)
  const layoutFile = join(kit, "src/routes/+layout.svelte")
  const layout = readFileSync(layoutFile, "utf8")
  assert.match(layout, /import "\.\.\/spanui\/theme\.css"/)
  const { compile } = await import("svelte/compiler")
  compile(layout, { filename: layoutFile })
  assert.doesNotMatch(run([cli, "init"], false, kit), /update|create/)
  for (const style of styles) {
    const id = "theme/" + style.toLowerCase().replaceAll(" ", "-")
    run([cli, "add", id], false, kit)
    assert.equal(
      readFileSync(join(kit, "src/spanui/theme.css"), "utf8"),
      themeBundle(decode(style)).css
    )
  }
  assert.equal(readFileSync(layoutFile, "utf8"), layout)
  console.log(
    "PASS theme assets, connections, presets, dry runs, local edits and ambiguous entries"
  )
  assert.match(invoke(), /spanui add components/)
  assert.match(reject("view", "components", "-f", "react"), /one component/)
  assert.match(reject("add", "layouts", "-f", "html"), /React or Vue/)
  assert.match(reject("add", "layout/button", "-f", "react"), /Unknown layout/)
  for (const fw of ["react", "vue"]) {
    const ext = frameworks[fw].extension
    const dir = "split-" + fw
    const opts = ["--split", "-f", fw, "-d", dir]
    assert.match(invoke("add", "layout/grid", ...opts, "--dry-run"), /grid/)
    assert.ok(!existsSync(local(dir)))
    invoke("add", "layout/block-page", "layout/metric-card", ...opts)
    assert.ok(existsSync(local(dir + "/icons.ts")))
    assert.ok(existsSync(local(dir + "/layouts/split-layout." + ext)))
    assert.ok(existsSync(local(dir + "/components/card." + ext)))
    const all = ["add", "layouts", "layout/grid", "button", ...opts]
    invoke(...all)
    assert.equal(
      invoke(...all).match(/^unchanged /gm).length,
      layoutIds.length + 3
    )
    assert.match(
      read(dir + "/layouts/metric-card." + ext),
      /\.\.\/components\/card/
    )
    assert.ok(existsSync(local(dir + "/components/button." + ext)))
    assert.equal(
      invoke("add", "components", "layouts", ...opts, "--dry-run")
        .trim()
        .split(/\r?\n/).length,
      componentIds.length + layoutIds.length + 1
    )
    write(dir + "/components/card." + ext, "my edits")
    assert.match(reject("add", "components", ...opts), /conflict/)
    assert.match(invoke(), /spanui add components/)
    assert.match(reject("view", "components", "-f", "react"), /one component/)
    assert.match(reject("add", "layouts", "badge", ...opts), /conflict/)
    assert.ok(!existsSync(local(dir + "/components/badge." + ext)))
    assert.match(invoke("view", "layout/grid", "-f", fw), /layouts\/grid/)
    assert.match(invoke("add", "layouts", "-f", fw, "--dry-run"), /grid/)
  }
  for (const fw of ["react", "vue"]) {
    const ext = frameworks[fw].extension
    const dir = "menus-" + fw
    const menus = [
      "add",
      "dropdown-menu",
      "dropdown-menu-trigger",
      "-f",
      fw,
      "-d",
      dir,
    ]
    assert.equal(
      invoke(...menus, "--dry-run").match(/button\.(vue|tsx)/g).length,
      1
    )
    assert.ok(!existsSync(local(dir)))
    invoke(...menus)
    assert.ok(existsSync(local(dir + "/components/button." + ext)))
    for (const id of ["dropdown-menu", "dropdown-menu-trigger"]) {
      const source = read(dir + "/components/" + id + "." + ext)
      assert.match(source, /import .*Button.* from "\.\/button(?:\.vue)?"/)
      assert.doesNotMatch(source, /_defineComponent|_openBlock/)
      assert.equal(source, invoke("view", id, "-f", fw, "--source"))
    }
    const flat = "legacy-" + fw
    write("spanui.json", JSON.stringify({ framework: fw, dir: flat }))
    invoke(
      "add",
      "block-page",
      "chart-panel",
      "metric-card",
      "date-picker",
      "field-label",
      "sidebar-trigger"
    )
    assert.ok(existsSync(local(flat + "/button." + ext)))
    assert.match(
      read(flat + "/layouts/sidebar-trigger." + ext),
      /from "\.\.\/button(?:\.vue)?"/
    )
    for (const dep of ["card", "layouts/split-layout", "calendar", "label"])
      assert.ok(existsSync(local(flat + "/" + dep + "." + ext)))
    for (const id of ["chart-panel", "metric-card"])
      assert.match(
        read(flat + "/" + id + "." + ext),
        /from "\.\/card(?:\.vue)?"/
      )
    assert.ok(existsSync(local(flat + "/icons.ts")))
    assert.match(
      read(flat + "/layouts/block-page." + ext),
      /from "\.\/split-layout(?:\.vue)?"/
    )
    rmSync(local("spanui.json"))
  }
  assert.match(invoke("search", "searchable dropdown"), /^combobox /)
  assert.equal(
    invoke("list").trim().split(/\r?\n/).length,
    componentIds.length + layoutIds.length
  )
  assert.equal(
    invoke("list", "-f", "html").trim().split(/\r?\n/).length,
    componentIds.length
  )
  assert.match(reject("add", "split-layout", "-f", "html"), /Unknown component/)
  assert.match(invoke("search", "split layout"), /^split-layout /)
  assert.match(
    invoke("view", "color-picker", "-f", "html"),
    /circle, swatch, inline/
  )
  assert.match(reject("add", "button"), /framework/)
  for (const fw of frameworkIds) {
    const root = fw === "html" ? "spanui" : "src/spanui"
    invoke("add", "button", "-f", fw)
    const viewButton = invoke("view", "button", "-f", fw)
    assert.ok(
      viewButton.includes(
        root + "/components/button." + frameworks[fw].extension
      )
    )
    assert.ok(
      existsSync(local(root + "/components/button." + frameworks[fw].extension))
    )
    const dir = "components/" + fw
    const args = ["add", "components", "-f", fw, "-d", dir]
    invoke(...args, "--dry-run")
    assert.ok(!existsSync(local(dir)))
    assert.equal(
      invoke(...args, "button").match(/^create /gm).length,
      componentIds.length + (isAdapter(fw) ? 1 : 0)
    )
    assert.ok(!existsSync(local(dir + "/layouts")))
    for (const id of componentIds) {
      const base = "public/standalone/" + fw + "-" + id
      assert.equal(
        read(dir + "/components/" + id + "." + frameworks[fw].extension),
        readFileSync(base + (isAdapter(fw) ? "-project.txt" : ".txt"), "utf8")
      )
    }
    assert.match(invoke(...args), /^unchanged /)
    if (fw !== "react" && fw !== "vue") continue
    const layouts = ["add", ...layoutIds, "-f", fw, "-d", dir]
    invoke(...layouts, "--dry-run")
    assert.ok(!existsSync(local(dir + "/layouts")))
    invoke(...layouts)
    for (const id of layoutIds) {
      const file = id + "." + frameworks[fw].extension
      const widget = ["metric-card", "chart-panel"].includes(id)
      assert.equal(
        read(dir + "/layouts/" + file),
        readFileSync(
          "public/standalone/" + fw + "-" + id + "-modular.txt",
          "utf8"
        )
      )
      assert.ok(!existsSync(local(dir + "/" + file)))
      if (widget) {
        const view = invoke("view", id, "-f", fw)
        assert.ok(
          view.includes(
            'from "./spanui/layouts/' + id + (fw === "vue" ? '.vue"' : '"')
          )
        )
        assert.ok(view.includes("dashboard widget"))
      }
    }
    assert.match(invoke("view", "block-page", "-f", fw), /Block Page/)
    assert.match(invoke(...layouts), /^unchanged /)
    assert.match(invoke("view", "split-layout", "-f", fw), /docs\/layouts\//)
  }
  console.log("PASS all component copies and idempotent installs")
  for (const [dep, extension] of [
    ["@angular/core", "ts"],
    ["svelte", "svelte"],
  ]) {
    write("package.json", JSON.stringify({ devDependencies: { [dep]: "*" } }))
    assert.ok(
      invoke("add", "button", "--dry-run").includes("button." + extension)
    )
  }
  write("package.json", '{"private":true}')
  write("index.html", "")
  assert.match(invoke("add", "button", "--dry-run"), /button\.html/)
  write("package.json", '{"dependencies":{"react":"19"}}')
  assert.match(invoke("add", "button", "--dry-run"), /button\.tsx/)
  write("package.json", '{"devDependencies":{"vue":"3.5"}}')
  invoke("init", "--dry-run")
  assert.ok(!existsSync(local("spanui.json")))
  invoke("init")
  assert.deepEqual(JSON.parse(read("spanui.json")), {
    framework: "vue",
    dir: "src/spanui",
    split: true,
  })
  invoke("add", "layout/metric-card")
  assert.ok(existsSync(local("src/spanui/components/card.vue")))
  assert.ok(existsSync(local("src/spanui/layouts/metric-card.vue")))
  // A pre-0.5 custom directory may match the new root and still be flat.
  write("spanui.json", JSON.stringify({ framework: "vue", dir: "src/spanui" }))
  invoke("add", "button")
  assert.ok(existsSync(local("src/spanui/button.vue")))
  // Configuration written before split folders became the default.
  write(
    "spanui.json",
    JSON.stringify({ framework: "vue", dir: "src/components/ui" }, null, 2) +
      "\n"
  )
  invoke("init")
  assert.deepEqual(JSON.parse(read("spanui.json")), {
    framework: "vue",
    dir: "src/components/ui",
  })
  invoke("add", "button")
  invoke("add", "dialog")
  assert.match(read("src/components/ui/dialog.vue"), /from "\.\/icons"/)
  assert.ok(existsSync(local("src/components/ui/icons.ts")))
  const button = "src/components/ui/button.vue"
  assert.equal(read(button), invoke("view", "button", "--source"))
  invoke("add", "split-layout", "button")
  const split = "src/components/ui/layouts/split-layout.vue"
  assert.equal(read(split), invoke("view", "split-layout", "--source"))
  write(split, "custom layout\n")
  assert.match(invoke("diff", "split-layout"), /-custom layout/)
  assert.match(reject("add", "grid", "split-layout"), /conflict/)
  assert.ok(!existsSync(local("src/components/ui/layouts/grid.vue")))
  write(button, "local edit\n")
  assert.match(reject("add", "tabs", "button"), /conflict/)
  assert.match(invoke("diff", "button"), /-local edit/)
  assert.match(reject("add", "tabs", "../unknown"), /Unknown component/)
  assert.equal(read(button), "local edit\n")
  assert.ok(!existsSync(local("src/components/ui/tabs.vue")))
  for (const dir of [
    "../out",
    "/tmp/out",
    "C:\\temp",
    ".git/hooks",
    "a/../../out",
  ])
    reject("add", "tabs", "--dir", dir)
  mkdirSync(local("elsewhere"))
  symlinkSync(local("elsewhere"), local("linked"), "junction")
  reject("add", "tabs", "--dir", "linked")
  mkdirSync(local("safe"))
  symlinkSync(local("elsewhere"), local("safe/layouts"), "junction")
  reject("add", "grid", "--dir", "safe")
  assert.ok(!existsSync(local("elsewhere/grid.vue")))
  assert.ok(!existsSync(local("elsewhere/tabs.vue")))
  rmSync(local("spanui.json"))
  invoke("init", "--split", "--dir", "src/ui")
  assert.deepEqual(JSON.parse(read("spanui.json")), {
    framework: "vue",
    dir: "src/ui",
    split: true,
  })
  invoke("add", "layout/chart-panel")
  assert.ok(existsSync(local("src/ui/components/card.vue")))
  assert.ok(existsSync(local("src/ui/layouts/chart-panel.vue")))
  console.log("PASS detection, init, diff, conflicts, path checks and symlinks")
  console.log(run([resolve("tools/mcp-test.mjs"), cli]).trim())
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
