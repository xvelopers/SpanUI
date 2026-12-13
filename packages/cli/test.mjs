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
import { frameworkIds, frameworks } from "../../components/frameworks.ts"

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
  assert.match(invoke("search", "searchable dropdown"), /^combobox /)
  assert.equal(invoke("list").trim().split(/\r?\n/).length, componentIds.length)
  assert.match(
    invoke("view", "color-picker", "-f", "html"),
    /circle, swatch, inline/
  )
  assert.match(reject("add", "button"), /framework/)
  for (const fw of frameworkIds) {
    const dir = "components/" + fw
    const args = ["add", ...componentIds, "-f", fw, "-d", dir]
    invoke(...args, "--dry-run")
    assert.ok(!existsSync(local(dir)))
    invoke(...args)
    for (const id of componentIds) {
      assert.equal(
        read(dir + "/" + id + "." + frameworks[fw].extension),
        readFileSync("public/standalone/" + fw + "-" + id + ".txt", "utf8")
      )
    }
    assert.match(invoke(...args), /^unchanged /)
  }
  console.log("PASS all component copies and idempotent installs")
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
    dir: "src/components/ui",
  })
  invoke("add", "button")
  const button = "src/components/ui/button.vue"
  assert.equal(read(button), invoke("view", "button", "--source"))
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
  assert.ok(!existsSync(local("elsewhere/tabs.vue")))
  console.log("PASS detection, init, diff, conflicts, path checks and symlinks")
  console.log(run([resolve("tools/mcp-test.mjs"), cli]).trim())
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
