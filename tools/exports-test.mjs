import { adapterIds, frameworks } from "../components/frameworks.ts"
import { componentSource } from "./component-source.mjs"
import { iconNames, iconModule } from "./icons.mjs"
import { layoutIds } from "./layouts/index.mjs"
import { projectSource } from "./exports.mjs"
import { projectFile } from "../components/layouts.ts"
import { formModules, formFile } from "./form-files.mjs"
import assert from "node:assert/strict"
import { parseSync } from "@babel/core"
import { build } from "esbuild"
import { posix } from "node:path"
import { readFile } from "node:fs/promises"
import { strFromU8, unzipSync } from "fflate"
import { vueModule } from "./exports.mjs"

const app = new URL("../", import.meta.url)
const root = new URL("public/standalone/", app)
const read = (file) => readFile(new URL(file, root), "utf8")
const { converted } = JSON.parse(await read("index.json"))
const iconsFor = async (framework) =>
  Object.fromEntries(
    Object.entries(JSON.parse(await read(framework + "-icon-index.json"))).map(
      ([key, names]) => [key.slice(framework.length + 1), names]
    )
  )
assert.deepEqual(
  await iconsFor("react"),
  await iconsFor("vue"),
  "React and Vue should use the same icon sets"
)
for (const framework of adapterIds) {
  const ext = "." + frameworks[framework].extension
  const library = unzipSync(
    await readFile(new URL("create-" + framework + ".zip", root))
  )
  assert.equal(
    strFromU8(library["icons.ts"]),
    await read(framework + "-icons.ts")
  )
  const modules = new Map()
  for (const name of converted) {
    const file = name + ext
    const code = await componentSource(framework, file)
    const css = await readFile(
      new URL("components/styles/" + name + ".css", app),
      "utf8"
    )
    const standalone = await read(framework + "-" + name + ".txt")
    for (const copy of [code, standalone]) {
      assert.doesNotMatch(copy, /\.\.\/(?:core|styles)\/|\.css\?raw/, file)
      assert.ok(copy.includes(css.trim()), file + " must embed the shared CSS")
    }
    assert.equal(await read(framework + "-" + name + "-modular.txt"), code)
    assert.equal(
      strFromU8(library["components/" + file]),
      projectSource(projectFile(file), code),
      file
    )
    modules.set(file, code)
  }
  for (const id of layoutIds)
    modules.set(id + ext, await read(framework + "-" + id + "-modular.txt"))
  for (const id of formModules)
    modules.set(id + ".ts", await read(formFile(framework, id)))
  for (const id of ["card", "field", "dropdown-menu", "input-otp"]) {
    const api = JSON.parse(await read(framework + "-" + id + "-api.json"))
    assert.ok(api.family.members.includes(id))
    const files = unzipSync(
      await readFile(new URL(api.family.archive.split("/").pop(), root))
    )
    // Resolve only files inside the downloaded archive. Reference every
    // exported symbol so a missing named export fails the build.
    await build({
      bundle: true,
      write: false,
      external: [framework],
      format: "esm",
      stdin: {
        contents:
          api.family.import +
          "\nexport " +
          api.family.import.slice(7).split(" from ")[0],
        loader: "ts",
      },
      plugins: [
        {
          name: "family",
          setup(builder) {
            builder.onResolve({ filter: /^\./ }, (args) => {
              const base = posix.join(posix.dirname(args.importer), args.path)
              const path = [base, base + ext, base + "/index.ts"].find(
                (path) => files[path]
              )
              assert.ok(path, "Missing " + base)
              return { path, namespace: "family" }
            })
            builder.onLoad(
              { filter: /.*/, namespace: "family" },
              ({ path }) => {
                const raw = strFromU8(files[path])
                return {
                  contents: path.endsWith(".vue")
                    ? vueModule(raw, path).script
                    : raw,
                  loader: path.endsWith(".tsx") ? "tsx" : "ts",
                }
              }
            )
          },
        },
      ],
    })
    const barrel = strFromU8(files[api.family.entry])
    for (const part of api.family.members) {
      assert.ok(barrel.includes("../spanui-parts/" + part))
      assert.equal(
        strFromU8(files["spanui-parts/" + part + ext]),
        modules.get(part + ext)
      )
    }
    for (const [path, bytes] of Object.entries(files)) {
      if (!path.startsWith("spanui-parts/")) continue
      for (const [, dependency] of strFromU8(bytes).matchAll(
        /from "\.\/([^"]+)"/g
      ))
        assert.ok(
          files[
            "spanui-parts/" + dependency + (framework === "vue" ? "" : ext)
          ],
          path + " imports " + dependency
        )
    }
  }
  const iconIndex = JSON.parse(await read(framework + "-icon-index.json"))
  let archives = 0
  let composed = 0
  async function check(key, file, parts, source, helpers = []) {
    const files = unzipSync(await readFile(new URL(key + ".zip", root)))
    const icons = iconNames(
      [source, ...parts.map((id) => modules.get(id + ext))].join("\n")
    )
    assert.deepEqual(iconIndex[key] ?? [], icons, key)
    if (icons.length) {
      helpers = [...new Set([...helpers, "icons.ts"])]
      modules.set("icons.ts", iconModule(framework, icons))
      assert.equal(await read(key + "-icons.txt"), modules.get("icons.ts"))
    }
    const layout = layoutIds.includes(file.slice(0, -ext.length))
    const project = layout || /^(block-|page-|layout-example-)/.test(file)
    const names = [
      layout ? projectFile(file) : file,
      ...[...parts.map((id) => id + ext), ...helpers].map((path) =>
        project ? projectFile(path) : path
      ),
    ]
    assert.deepEqual(Object.keys(files), names, key)
    for (const entry of names) {
      const code = strFromU8(files[entry])
      assert.equal(
        code,
        entry === names[0]
          ? source
          : project && entry.startsWith("spanui/components/")
            ? projectSource(entry, modules.get(posix.basename(entry)))
            : modules.get(posix.basename(entry)),
        key + " " + entry
      )
      for (const [, part] of code.matchAll(/\bfrom ["'](\.\.?\/[^"']+)["']/g)) {
        const path = posix.join(posix.dirname(entry), part)
        assert.ok(
          Object.hasOwn(files, framework === "vue" ? path : path + ext) ||
            Object.hasOwn(files, path + ".ts"),
          key + " missing " + path + " from " + entry
        )
      }
    }
    const standalone = await read(key + "-standalone.txt")
    assert.deepEqual(iconNames(standalone), [], key)
    if (icons.length) assert.match(standalone, /Copyright/, key)
    assert.doesNotMatch(standalone, /^import .* from ["']\.\//m, key)
    if (modules.has(file)) {
      assert.equal(standalone, await read(key + ".txt"))
      if (framework === "vue") {
        // Vue can emit duplicate helper imports without reporting an error.
        const { script } = vueModule(standalone, file)
        parseSync(script, {
          filename: file,
          babelrc: false,
          configFile: false,
          parserOpts: { plugins: ["typescript"] },
        })
      }
    } else {
      if (framework === "vue" && parts.length) {
        assert.ok(standalone.includes("<template>"), key + " editable template")
        assert.ok(standalone.includes("<script setup"), key + " editable setup")
      }
      // All example checkboxes must use the library implementation.
      assert.doesNotMatch(source, /<input\b[^>]*type="checkbox"/, key)
      if (parts.length > 1) composed++
    }
    archives++
  }
  for (const id of converted) {
    const key = framework + "-" + id
    const { parts, dependencies } = JSON.parse(
      await read(key + "-manifest.json")
    )
    const expected = {
      card: ["card-header", "card-content", "card-footer"],
      "field-set": ["field-legend"],
      "dropdown-menu": ["dropdown-menu-trigger", "dropdown-menu-item"],
    }
    for (const part of expected[id] ?? [])
      assert.ok(parts.includes(part), key + " " + part)
    if (id === "input-otp") {
      assert.match(await read(key + "-demo.txt"), /<InputOTP\b/)
      if (framework === "react")
        assert.match(modules.get(id + ext), /export const InputOtp = InputOTP/)
    }
    await check(key, id + ext, dependencies, modules.get(id + ext))
    await check(
      key + "-demo",
      id + ".demo" + ext,
      parts,
      await read(key + "-demo.txt")
    )
    for (const variant of JSON.parse(await read(key + ".json"))) {
      await check(
        key + "--" + variant.suffix,
        id + "." + variant.suffix + ext,
        variant.parts,
        variant.code
      )
    }
  }
  for (const id of layoutIds)
    await check(
      framework + "-" + id,
      id + ext,
      id === "block-page"
        ? ["split-layout"]
        : id === "sidebar-trigger"
          ? ["button"]
          : ["metric-card", "chart-panel"].includes(id)
            ? ["card"]
            : [],
      modules.get(id + ext)
    )
  const previews = JSON.parse(await read(framework + "-layout-examples.json"))
  assert.equal(
    new Set(Object.values(previews).map((p) => p.name)).size,
    layoutIds.length
  )
  for (const id of layoutIds) {
    const preview = previews[id]
    assert.ok(preview.parts.includes(id), id)
    if (id === "grid") assert.deepEqual(preview.parts, ["grid"])
    if (preview.kind !== "layout-example") continue
    const file = "layout-example-" + id
    const key = framework + "-" + file
    await check(key, file + ext, preview.parts, await read(key + ".txt"))
  }
  for (const kind of ["block", "page"]) {
    for (const { name, parts, code, helpers } of JSON.parse(
      await read(framework + "-" + kind + "s.json")
    )) {
      const file = kind + "-" + name
      const key = framework + "-" + file
      const source = await read(key + ".txt")
      if (code !== undefined) assert.equal(source, code)
      if (kind === "block") {
        const css =
          (framework === "react"
            ? source.match(/const blockStyles = [^\x60]*\x60([^\x60]*)\x60/)
            : source.match(/<style>([\s\S]*?)<\/style>/))?.[1]?.trim() ?? ""
        assert.ok(
          css.split("\n").length < 50,
          key + " should reuse shared styles"
        )
        if (name.startsWith("sidebar-")) {
          const overlay = name === "sidebar-10" || name === "sidebar-13"
          assert.ok(
            parts.includes(overlay ? "sidebar-layout" : "sidebar-provider")
          )
          for (const part of [
            "sidebar-menu",
            "sidebar-inset",
            ...(overlay ? [] : ["sidebar-trigger", "sidebar-close"]),
          ])
            assert.ok(parts.includes(part), key + " " + part)
          assert.doesNotMatch(
            source,
            /function toggleSidebar|function syncNavigation/
          )
          if (name === "sidebar-07")
            for (const part of [
              "sidebar-rail",
              "sidebar-menu-button",
              "sidebar-group-label",
              "sidebar-menu-sub",
            ])
              assert.ok(parts.includes(part), key + " " + part)
          if (name !== "sidebar-12") assert.ok(!css.includes(".ui-calendar"))
          if (name !== "sidebar-13") assert.ok(!css.includes(".settings"))
        }
        if (/^(login|signup)-/.test(name)) {
          for (const id of ["auth-layout", "container"])
            assert.ok(parts.includes(id), key + " " + id)
        }
        if (["layout-01", "layout-03", "dashboard-01"].includes(name)) {
          for (const id of [
            "app-shell",
            "sidebar-provider",
            "sidebar-trigger",
            "sidebar-close",
            "sidebar-rail",
            "sidebar-content",
            "sidebar-menu",
            "sidebar-menu-button",
            "sidebar-inset",
          ])
            assert.ok(parts.includes(id), key + " " + id)
          assert.ok(!parts.includes("sidebar-menu-item"))
          assert.doesNotMatch(
            css,
            /\.ui-sidebar|\.pl-sidebar-|\[data-(collapsed|view|nav|shell-)/
          )
          assert.doesNotMatch(source, /hidePopover|showPopover/)
        }
        if (name === "layout-01" || name === "dashboard-01") {
          for (const id of [
            "dashboard-layout",
            "page-content",
            "page-header",
            "grid",
            "stack",
            "inline",
            "sidebar-group-label",
            "sidebar-group",
            "metric-card",
            "chart-panel",
            "badge",
            "button-group",
            "dialog",
          ])
            assert.ok(parts.includes(id), key + " " + id)
          const single = await read(key + "-standalone.txt")
          assert.doesNotMatch(
            single,
            /\.ui-button\[data-variant=["']?destructive/
          )
          assert.match(single, /\.ui-button\[data-variant=["']?outline/)
          assert.match(single, /\.ui-button\[data-variant=["']?ghost/)
        }
      }
      if (name.startsWith("form-")) {
        assert.ok(
          helpers.includes("form-validation.ts") &&
            helpers.includes("use-form.ts")
        )
        assert.equal(new Set(helpers).size, helpers.length)
        assert.ok(source.includes("useForm("))
        for (const id of [
          "field",
          "field-group",
          "field-error",
          "card",
          "card-header",
          "card-content",
          "card-footer",
          "label",
          "field-label",
        ])
          assert.ok(parts.includes(id), key + " " + id)
        assert.doesNotMatch(
          source,
          /function bindForm|<p role="alert"|\.ui-(card|label|input|checkbox|field)\s*[{,]/,
          key
        )
        if (name !== "form-invites")
          assert.doesNotMatch(source, /<style[ >]/, key)
      }
      await check(key, file + ext, parts, source, helpers)
    }
  }
  console.log(
    "PASS",
    framework,
    archives,
    "ZIPs and standalone files,",
    composed,
    "examples using multiple components"
  )
}
