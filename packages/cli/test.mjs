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
import { join, resolve } from "node:path"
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
function run(args, fail = false) {
  const result = spawnSync(process.execPath, args, {
    cwd,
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
