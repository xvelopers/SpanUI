import { componentIds } from "../components/catalog.ts"
import { adapterIds, frameworkIds } from "../components/frameworks.ts"
import { layoutIds } from "./layouts/index.mjs"
import { projectFile } from "../components/layouts.ts"
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { readFile } from "node:fs/promises"
import { createInterface } from "node:readline"
import { fileURLToPath } from "node:url"

function stdio() {
  const proc = spawn(
    process.execPath,
    process.argv[2]
      ? [process.argv[2], "mcp"]
      : [fileURLToPath(new URL("./mcp.mjs", import.meta.url))]
  )
  const responses = createInterface({ input: proc.stdout })[
    Symbol.asyncIterator
  ]()
  return {
    close: () => proc.stdin.end(),
    async exchange(message) {
      proc.stdin.write(JSON.stringify(message) + "\n")
      if ("id" in message) return JSON.parse((await responses.next()).value)
    },
  }
}
const transport =
  process.argv[2] === "--http" ? await import("./mcp-http-test.mjs") : stdio()
let id = 0
async function send(method, params, notify = false) {
  const response = await transport.exchange({
    jsonrpc: "2.0",
    method,
    params,
    ...(notify ? {} : { id: ++id }),
  })
  if (notify) return
  assert.equal(response.id, id)
  assert.ok(!response.error)
  return response.result
}
async function call(name, args) {
  const result = await send("tools/call", { name, arguments: args })
  assert.ok(!result.isError, result.content[0].text)
  return result.content[0].text
}
async function query(name, args) {
  return JSON.parse(await call(name, args))
}
let compacted = 0
async function checkExample(args, expected) {
  const source = await call("get_component", args)
  if (!expected.includes(";base64,")) {
    assert.equal(source, expected)
    return
  }
  compacted++
  assert.doesNotMatch(source, /;base64,/)
  assert.match(source, /data:image\/svg\+xml,/)
  assert.ok(source.length < expected.length)
  assert.equal(
    await call("get_component", { ...args, includeAssets: true }),
    expected
  )
  if (args.name === "attachment" && args.example) {
    assert.ok(Buffer.byteLength(source) < 5000)
    console.log(
      "Attachment",
      args.framework,
      Buffer.byteLength(expected),
      "->",
      Buffer.byteLength(source),
      "bytes"
    )
  }
}
async function checkPage(framework, name, full, entry) {
  const manifest = await query("get_page", {
    name,
    framework,
    mode: "manifest",
  })
  assert.equal(manifest.entry, entry)
  assert.deepEqual(
    [...manifest.components, ...(manifest.helpers ?? [])],
    Object.keys(full).filter((file) => file !== entry)
  )
  const main = await query("get_page", { name, framework, mode: "entry" })
  assert.deepEqual(main, { [entry]: full[entry] })
  const single = await query("get_page", {
    name,
    framework,
    mode: "standalone",
  })
  const key = framework + "-" + entry.split(".")[0]
  const expected = await readFile(
    new URL("../public/standalone/" + key + "-standalone.txt", import.meta.url),
    "utf8"
  )
  assert.deepEqual(single, { [entry]: expected })
}
try {
  const hello = await send("initialize", {
    protocolVersion: "2025-11-25",
    capabilities: {},
    clientInfo: { name: "test", version: "1" },
  })
  assert.ok(hello.capabilities.tools)
  assert.equal(hello.serverInfo.name, "spanui")
  assert.match(hello.instructions, /src\/spanui\/layouts/)
  assert.match(hello.instructions, /add components/)
  assert.match(hello.instructions, /add layouts/)
  await send("notifications/initialized", {}, true)
  const { tools } = await send("tools/list", {})
  for (const tool of tools) {
    const schema = tool.inputSchema.properties.framework
    if (!schema) continue
    const expected =
      tool.name === "get_form_module"
        ? [...adapterIds, "javascript"]
        : ["get_icons", "get_layout", "get_page"].includes(tool.name)
          ? adapterIds
          : frameworkIds
    assert.deepEqual(schema.enum, expected, tool.name)
  }
  assert.deepEqual(tools.map((tool) => tool.name).sort(), [
    "describe_component",
    "get_component",
    "get_form_module",
    "get_guide",
    "get_icons",
    "get_layout",
    "get_page",
    "list_components",
    "list_examples",
    "search_components",
  ])
  assert.ok(
    (await query("get_icons", { query: "panelleft" })).includes("PanelLeftIcon")
  )
  for (const framework of ["react", "vue"]) {
    const files = await query("get_icons", {
      framework,
      names: "XIcon, PanelLeftIcon, XIcon",
    })
    assert.deepEqual(Object.keys(files), ["icons.ts"])
    assert.equal(files["icons.ts"].match(/export const /g).length, 2)
    assert.match(files["icons.ts"], /export const PanelLeftIcon/)
    assert.equal(
      (
        await query("get_component", {
          framework,
          name: "select",
          format: "files",
        })
      )["icons.ts"],
      (await query("get_icons", { framework, names: "ChevronDownIcon" }))[
        "icons.ts"
      ]
    )
  }
  for (const framework of ["react", "vue", "javascript"]) {
    for (const name of tools.find((t) => t.name === "get_form_module")
      .inputSchema.properties.name.enum) {
      if (framework === "javascript" && name === "use-form") continue
      const result = await query("get_form_module", { framework, name })
      const file = name + (framework === "javascript" ? ".js" : ".ts")
      assert.deepEqual(Object.keys(result), [file])
      assert.ok(result[file].includes("export"))
      const single = await query("get_form_module", {
        framework,
        name,
        format: "standalone",
      })
      assert.ok(single[file].includes("export"))
      assert.doesNotMatch(single[file], /from ["']\.\//)
      if (name === "use-form")
        assert.match(result[file], new RegExp("from ." + framework + "."))
    }
  }
  assert.ok(tools.every((tool) => tool.annotations.readOnlyHint))
  for (const [phrase, name] of [
    ["searchable dropdown", "combobox"],
    ["searchable multi select", "multi-select"],
    ["multiselect", "multi-select"],
    ["selectbutton", "segmented-control"],
    ["confirm before deleting", "alert-dialog"],
    ["sortable table", "data-table"],
    ["date range picker", "range-calendar"],
    ["global notifications", "sonner"],
    ["movable sections", "layout-03"],
    ["resizable record list", "layout-02"],
    ["split layout with three columns", "layout-02"],
    ["app shell", "layout-01"],
    ["sign in with split layout", "login-02"],
    ["sign up with social providers", "signup-05"],
    ["modal", "dialog"],
    ["async server validation", "form-account"],
    ["password confirmation validation", "form-registration"],
  ]) {
    const hits = await query("search_components", { query: phrase, limit: 1 })
    assert.deepEqual(
      hits.map((hit) => hit.name),
      [name],
      phrase
    )
  }
  for (const kind of ["page", "block", "component"]) {
    const hits = await query("search_components", {
      query: "dashboard chart",
      kind,
    })
    assert.ok(hits.length && hits.every((hit) => hit.kind === kind))
  }
  assert.deepEqual(
    await query("search_components", { query: "nonexistentword" }),
    []
  )
  assert.ok(
    (
      await query("search_components", { query: "select groups" })
    )[0].variants.includes("groups")
  )
  for (const [name, path] of Object.entries({
    index: "llms.txt",
    full: "llms-full.txt",
    skill: "standalone/SKILL.md",
  })) {
    const guide = await call("get_guide", { name })
    assert.equal(
      guide,
      await readFile(new URL("../public/" + path, import.meta.url), "utf8")
    )
    assert.match(guide, /\/create/)
    assert.match(guide, /get_guide/)
    assert.match(guide, /npx spanui@latest init/)
    assert.match(guide, /npx spanui@latest mcp/)
    for (const phrase of [
      "src/spanui/layouts/",
      "add components",
      "add layout/grid",
      "add layouts",
      "Include layouts and dashboard widgets",
      "src/spanui/components/",
    ])
      assert.ok(guide.includes(phrase), name + " missing " + phrase)
    if (name === "skill") continue
    assert.ok(guide.includes(componentIds.length + " components"))
    for (const id of componentIds)
      for (const fw of frameworkIds) {
        assert.ok(
          guide.includes("/docs/components/" + fw + "/" + id + ")"),
          fw + " " + id
        )
      }
  }
  for (const framework of ["svelte", "angular"]) {
    for (const name of componentIds) {
      const args = { name, framework }
      const api = await query("describe_component", args)
      const component = await call("get_component", args)
      const files = await query("get_component", {
        ...args,
        example: true,
        format: "files",
      })
      assert.equal(files[api.file], component)
      assert.ok(api.usage && api.import)
      const manifest = await query("get_component", {
        ...args,
        example: true,
        format: "manifest",
      })
      assert.ok(files[manifest.entry].includes(api.import))
      for (const variant of api.variants) {
        assert.ok(
          (
            await call("get_component", {
              ...args,
              variant,
              format: "standalone",
            })
          ).includes("ui-" + name)
        )
      }
    }
    console.log(
      "PASS MCP",
      framework,
      componentIds.length,
      "components and examples"
    )
  }
  const picker = { name: "color-picker", framework: "html" }
  const [first] = await query("search_components", {
    framework: "html",
    query: "color picker circle",
  })
  assert.equal(first.name, picker.name)
  assert.deepEqual(first.variants, ["circle"])
  assert.deepEqual(
    await query("search_components", {
      framework: "html",
      kind: "block",
      query: "login",
    }),
    []
  )
  const styles = await query("list_examples", picker)
  assert.deepEqual(
    styles.map((s) => s.suffix),
    ["circle", "swatch", "inline", "rtl"]
  )
  for (const { suffix: variant } of styles) {
    const files = await query("get_component", {
      ...picker,
      variant,
      format: "files",
    })
    if (variant === "rtl") {
      assert.match(files["color-picker.html"], /dir="rtl"/)
      assert.match(
        await call("get_component", { ...picker, variant }),
        /dir="rtl"/
      )
      continue
    }
    assert.ok(
      files["color-picker.html"].includes('data-variant="' + variant + '"')
    )
    assert.ok(
      (await call("get_component", { ...picker, variant })).includes(
        'data-variant="' + variant + '"'
      )
    )
  }
  console.log("PASS MCP guides, framework search and HTML variants")
  for (const [name, args] of [
    ["get_guide", { name: "../README.md" }],
    ["get_component", { name: "../catalog", framework: "vue" }],
    [
      "get_component",
      { name: "button", framework: "vue", includeAssets: "false" },
    ],
    [
      "get_component",
      { name: "button", framework: "react", variant: "unknown-example" },
    ],
    ["get_form_module", { name: "../form-validation", framework: "vue" }],
    ["get_form_module", { name: "use-form", framework: "javascript" }],
    ["get_page", { name: "__proto__", framework: "react" }],
    ["get_page", { name: "login-01", framework: "vue", mode: "unknown" }],
    ["search_components", { query: " " }],
    ["search_components", { query: "select", limit: 21 }],
    ["describe_component", { name: "constructor", framework: "vue" }],
    ["describe_component", { name: "select", framework: "unknown" }],
    [
      "get_component",
      { name: "select", framework: "html", variant: "unknown-example" },
    ],
    ["get_layout", { name: "stack", framework: "html" }],
    ["describe_component", { name: "select" }],
  ]) {
    assert.ok((await send("tools/call", { name, arguments: args })).isError)
  }
  console.log("PASS MCP intent search, filters and invalid calls")
  for (const framework of ["react", "vue"]) {
    const root = new URL("../public/standalone/", import.meta.url)
    for (const name of layoutIds) {
      const ext = framework === "react" ? ".tsx" : ".vue"
      const example = await query("get_layout", {
        framework,
        name,
        format: "example",
      })
      const manifest = JSON.parse(
        await readFile(
          new URL(framework + "-layout-examples.json", root),
          "utf8"
        )
      )[name]
      const key =
        (manifest.kind === "layout-example" ? "layout-example-" : "block-") +
        manifest.name
      assert.equal(
        example[key + ext],
        await readFile(
          new URL(framework + "-" + key + "-standalone.txt", root),
          "utf8"
        )
      )
      const single = await query("get_layout", { framework, name })
      assert.equal(
        single[name + ext],
        await readFile(
          new URL(framework + "-" + name + "-standalone.txt", root),
          "utf8"
        )
      )
      const modules = await query("get_layout", {
        framework,
        name,
        format: "files",
      })
      assert.ok(modules["spanui/layouts/" + name + ext])
      if (["metric-card", "chart-panel"].includes(name))
        assert.ok(modules["spanui/components/card" + ext])
      if (name === "block-page") {
        assert.ok(modules["spanui/layouts/split-layout" + ext])
        assert.ok(modules["spanui/icons.ts"])
      }
    }
    const blocks = JSON.parse(
      await readFile(new URL(framework + "-blocks.json", root), "utf8")
    )
    for (const { name, parts } of blocks) {
      const result = await send("tools/call", {
        name: "get_page",
        arguments: { framework, name },
      })
      const files = JSON.parse(result.content[0].text)
      const ext = framework === "vue" ? ".vue" : ".tsx"
      const key = "block-" + name
      await checkPage(framework, name, files, key + ext)
      if (name.startsWith("form-"))
        assert.equal(
          files["form-validation.ts"],
          await readFile(new URL("form-validation.txt", root), "utf8")
        )
      assert.equal(
        files[key + ext],
        await readFile(new URL(framework + "-" + key + ".txt", root), "utf8")
      )
      assert.ok(
        parts.every((part) =>
          files[projectFile(part + ext)]?.includes("<style")
        )
      )
    }
    console.log("PASS MCP", framework, blocks.length, "blocks")
    const pages = JSON.parse(
      await readFile(
        new URL(
          "../public/standalone/" + framework + "-pages.json",
          import.meta.url
        )
      )
    )
    for (const { name, code, parts } of pages) {
      const response = await send("tools/call", {
        name: "get_page",
        arguments: { framework, name },
      })
      const files = JSON.parse(response.content[0].text)
      const ext = framework === "vue" ? ".vue" : ".tsx"
      assert.equal(files["page-" + name + ext], code)
      await checkPage(framework, name, files, "page-" + name + ext)
      assert.ok(
        parts.every((part) =>
          files[projectFile(part + ext)]?.includes("<style")
        )
      )
    }
  }
  const names = (
    await send("tools/call", { name: "list_components" })
  ).content[0].text.split("\n")
  const catalog = JSON.parse(
    await readFile(new URL("../public/standalone/index.json", import.meta.url))
  )
  for (const name of names) {
    const args = { name, framework: "html" }
    const component = await call("get_component", args)
    assert.match(component, /<style>/)
    const files = await query("get_component", { ...args, format: "files" })
    const api = await query("describe_component", args)
    assert.deepEqual(Object.keys(files), api.files)
    assert.ok(component.includes(files[name + ".css"]))
    if (api.javascript) assert.ok(component.includes(files[name + ".js"]))
  }
  console.log("PASS MCP HTML sources for", names.length, "components")
  assert.deepEqual(names, componentIds)
  assert.deepEqual(names, catalog.converted)
  for (const name of names) {
    const [match] = await query("search_components", { query: name })
    assert.equal(match.name, name)
    const list = await send("tools/call", {
      name: "list_examples",
      arguments: { name },
    })
    const entries = JSON.parse(list.content[0].text)
    for (const framework of ["react", "vue"]) {
      const api = await query("describe_component", { name, framework })
      assert.ok(api.schema?.properties && api.schema.events)
      assert.ok(Array.isArray(api.usedWith) && Array.isArray(api.usedBy))
      if (name === "card") assert.ok(api.family.members.includes("card-title"))
      if (name === "input-otp")
        assert.ok(
          api.schema.events[
            framework === "vue" ? "update:modelValue" : "onValueChange"
          ]
        )
      assert.equal(api.file, name + (framework === "vue" ? ".vue" : ".tsx"))
      assert.ok(
        api.description && api.usage && api.import.includes("./" + name)
      )
      assert.deepEqual(
        api.variants,
        entries.map((item) => item.suffix)
      )
      assert.doesNotMatch(JSON.stringify(api), /<style|base64,/)
      if (name === "select") {
        assert.match(api.props, /items: Item\[\]/)
        assert.match(api.types.Item, /label: string/)
        if (framework === "vue") assert.equal(api.model.binding, "v-model")
        else assert.match(api.props, /onValueChange/)
      }
      if (name === "dialog" && framework === "vue") {
        assert.equal(api.model.binding, "v-model:open")
        assert.match(api.emits, /close/)
      }
      if (name === "command") assert.ok(api.domEvents.includes("item-select"))
      if (name === "combobox" || name === "multi-select") {
        if (framework === "vue") {
          assert.ok(api.slots.includes("option") && api.slots.includes("empty"))
          if (name === "multi-select") assert.ok(api.slots.includes("chip"))
        } else {
          assert.ok(api.schema.properties.renderOption)
          if (name === "multi-select")
            assert.ok(api.schema.properties.renderChip)
        }
      }
      if (name === "sonner") assert.match(api.helper, /toast\(/)
      const expected = JSON.parse(
        await readFile(
          new URL(
            "../public/standalone/" + framework + "-" + name + ".json",
            import.meta.url
          )
        )
      )
      assert.deepEqual(
        entries,
        expected.map(({ suffix, title }) => ({ suffix, title }))
      )
      for (const { suffix, code } of expected) {
        await checkExample({ name, framework, variant: suffix }, code)
      }
    }
  }
  for (const name of names)
    for (const framework of ["react", "vue"])
      for (const example of [true, false]) {
        const expected = await readFile(
          new URL(
            "../public/standalone/" +
              framework +
              "-" +
              name +
              (example ? "-demo.txt" : "-modular.txt"),
            import.meta.url
          ),
          "utf8"
        )
        if (example) await checkExample({ name, framework, example }, expected)
        else {
          assert.equal(
            await call("get_component", { name, framework, format: "modular" }),
            expected
          )
          const single = await call("get_component", { name, framework })
          assert.doesNotMatch(single, /^import .* from ["']\.\//m)
          assert.equal(
            single,
            await readFile(
              new URL(
                "../public/standalone/" + framework + "-" + name + ".txt",
                import.meta.url
              ),
              "utf8"
            )
          )
        }
      }
  for (const framework of ["react", "vue"]) {
    const ext = framework === "react" ? ".tsx" : ".vue"
    for (const args of [
      { name: "data-table", example: true },
      { name: "data-table", variant: "rtl" },
      { name: "dialog", example: true },
      { name: "dialog" },
    ]) {
      const read = (format) =>
        call("get_component", { ...args, framework, format })
      const manifest = JSON.parse(await read("manifest"))
      const files = JSON.parse(await read("files"))
      assert.deepEqual(Object.keys(files), [
        manifest.entry,
        ...manifest.components,
      ])
      assert.equal(files[manifest.entry], await read("modular"))
      assert.ok(files["button" + ext])
      if (args.name === "data-table") {
        assert.ok(files["checkbox" + ext])
        assert.match(files[manifest.entry], /<Checkbox\b/)
      }
      assert.doesNotMatch(await read("standalone"), /^import .* from ["']\.\//m)
    }
  }
  assert.ok(compacted > 0)
  console.log("PASS MCP", compacted, "compact examples and original assets")
  console.log(
    "PASS MCP retrieval for",
    names.length,
    "components and examples in React and Vue"
  )
} finally {
  transport.close?.()
}
