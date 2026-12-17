import { componentIds as names } from "../components/catalog.ts"
import { projectFile, projectSuffix } from "../components/layouts.ts"
import {
  defaultFramework,
  adapterIds,
  frameworkIds,
  frameworks,
} from "../components/frameworks.ts"

import { formFile, formModules } from "./form-files.mjs"
import { search } from "./mcp-search.mjs"

export const versions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]
const framework = { type: "string", enum: frameworkIds }
const adapter = { type: "string", enum: adapterIds }
const component = {
  type: "string",
  description: "Exact component ID from search_components or list_components.",
}
function tool(name, description, properties, required = []) {
  return {
    name,
    description,
    inputSchema: {
      type: "object",
      properties,
      required,
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
    },
  }
}
const guides = {
  index: "../llms.txt",
  full: "llms-full.txt",
  skill: "SKILL.md",
}
export function createMcpHandler({
  preview,
  loadIndex,
  layoutIds,
  registry,
  iconModule,
  blocks,
  pages,
  stateless = false,
}) {
  const tools = [
    tool(
      "get_guide",
      "Read the generated SpanUI library index, integration skill or full API guide. Prefer describe_component for a single component. The full guide is large.",
      { name: { type: "string", enum: Object.keys(guides) } },
      ["name"]
    ),
    tool(
      "get_icons",
      "List local SVG icons, optionally filtered by query. Supply framework and comma-separated names to generate one icons.ts file.",
      {
        framework: adapter,
        query: { type: "string", minLength: 1, maxLength: 100 },
        names: { type: "string", minLength: 1, maxLength: 5000 },
      }
    ),
    tool(
      "list_components",
      "List component IDs available in React, Vue and plain HTML.",
      {}
    ),
    tool(
      "search_components",
      "Find SpanUI components, blocks and pages by name or intent. Pass framework for matching example suffixes. HTML, Angular and Svelte exclude blocks and pages.",
      {
        query: { type: "string", minLength: 1, maxLength: 200 },
        framework,
        kind: { type: "string", enum: ["component", "block", "page"] },
        limit: { type: "integer", minimum: 1, maximum: 20, default: 5 },
      },
      ["query"]
    ),
    tool(
      "describe_component",
      "Inspect import, props, events, bindings and usage without downloading the implementation.",
      {
        name: component,
        framework,
      },
      ["name", "framework"]
    ),
    tool(
      "list_examples",
      "List example titles and variant suffixes for get_component.",
      {
        name: component,
        framework,
      },
      ["name"]
    ),
    tool(
      "get_component",
      "Component defaults to standalone. React, Vue, Svelte and Angular examples and variants default to modular source with local imports. Request standalone for a complete one-file example, manifest for filenames, files for all modular sources. HTML returns a paste-ready snippet or modular HTML, CSS and optional JavaScript files. Sample photos use placeholders unless includeAssets is true.",
      {
        name: component,
        framework,
        example: { type: "boolean" },
        format: {
          type: "string",
          enum: ["standalone", "modular", "manifest", "files"],
        },
        variant: {
          type: "string",
          description:
            "Example suffix from list_examples. Takes priority over example.",
        },
        includeAssets: { type: "boolean", default: false },
      },
      ["name", "framework"]
    ),
    tool(
      "get_layout",
      "Get a React or Vue layout or dashboard widget. Use format example for its working preview. The files format returns spanui/layouts/, spanui/components/ and shared icons as needed. Place spanui/ under src/ or run npx spanui@latest add layout/<name>.",
      {
        name: { type: "string", enum: layoutIds },
        framework: adapter,
        format: {
          type: "string",
          enum: ["standalone", "modular", "files", "example"],
          default: "standalone",
        },
      },
      ["name", "framework"]
    ),
    tool(
      "get_form_module",
      "Read one form helper. Start with form-validation (createForm), then use-form for React or Vue. Browser JavaScript uses createForm directly. Optional modules add validators, field arrays, schema adapters and draft persistence.",
      {
        name: { type: "string", enum: formModules },
        format: {
          type: "string",
          enum: ["modular", "standalone"],
          default: "modular",
          description: "Standalone inlines local imports for a single file.",
        },
        framework: { type: "string", enum: [...adapterIds, "javascript"] },
      },
      ["name", "framework"]
    ),
    tool(
      "get_page",
      "Read a block or page by ID. Use manifest for filenames, entry for the modular main file, standalone for one self-contained file, or full for all modular sources.",
      {
        name: {
          type: "string",
          description:
            "Block or page ID from search_components, e.g. login-01 or tasks.",
        },
        framework: adapter,
        mode: {
          type: "string",
          enum: ["manifest", "entry", "standalone", "full"],
          default: "full",
        },
      },
      ["name", "framework"]
    ),
  ]

  const output = (text, isError = false) => ({
    content: [{ type: "text", text }],
    isError,
  })
  const json = (value) => output(JSON.stringify(value))
  const invalid = (message) => output(message, true)
  const componentFile = (framework, file) =>
    preview(framework + "-" + file.split(".")[0] + "-modular.txt")

  function validate({ properties, required }, args) {
    if (!args || typeof args !== "object" || Array.isArray(args))
      return "Expected an arguments object."
    for (const key of required) {
      if (!Object.hasOwn(args, key)) return "Missing " + key + "."
    }
    for (const [key, value] of Object.entries(args)) {
      if (!Object.hasOwn(properties, key)) return "Unknown argument: " + key
      const rule = properties[key]
      if (rule.enum && !rule.enum.includes(value))
        return "Choose " + key + " from " + rule.enum.join(", ")
      if (rule.type === "integer") {
        if (
          !Number.isInteger(value) ||
          value < rule.minimum ||
          value > rule.maximum
        )
          return (
            key +
            " must be an integer from " +
            rule.minimum +
            " to " +
            rule.maximum +
            "."
          )
      } else if (typeof value !== rule.type)
        return key + " must be a " + rule.type + "."
      if (
        rule.minLength &&
        (value.trim().length < rule.minLength || value.length > rule.maxLength)
      )
        return "Enter a query of 1–200 characters."
    }
  }

  async function getPage({ name, framework, mode = "full" }) {
    const block = Object.hasOwn(blocks, name)
    if (!block && !Object.hasOwn(pages, name))
      return invalid("Unknown page or block. Try search_components.")
    const list = JSON.parse(
      await preview(framework + (block ? "-blocks.json" : "-pages.json"))
    )
    const item = list.find((item) => item.name === name)
    if (!item) return invalid("Rebuild the standalone previews first.")
    const { title, parts, helpers = [] } = item
    if (
      helpers.some(
        (file) =>
          file !== "icons.ts" && !formModules.some((id) => file === id + ".ts")
      )
    )
      return invalid("Unknown helper in page.")
    if (
      !parts.every((part) => names.includes(part) || layoutIds.includes(part))
    )
      return invalid("Unknown component in page.")
    const ext = "." + frameworks[framework].extension
    const key = (block ? "block-" : "page-") + name
    const entry = key + ext
    const components = parts.map((part) => projectFile(part + ext))
    if (mode === "manifest")
      return json({
        name,
        title,
        framework,
        entry,
        components,
        ...(helpers.length ? { helpers: helpers.map(projectFile) } : {}),
      })
    if (mode === "standalone")
      return json({
        [entry]: await preview(framework + "-" + key + "-standalone.txt"),
      })
    const code = block
      ? await preview(framework + "-" + key + ".txt")
      : item.code
    if (!code) return invalid("Rebuild the standalone previews first.")
    const files = { [entry]: code }
    if (mode === "full") {
      for (const id of parts)
        files[projectFile(id + ext)] = await preview(
          framework + "-" + id + projectSuffix(id)
        )
      for (const file of helpers)
        files[projectFile(file)] = await preview(
          file === "icons.ts"
            ? framework + "-" + key + "-icons.txt"
            : formFile(framework, file)
        )
    }
    return json(files)
  }

  function exampleCode(code, includeAssets) {
    if (includeAssets) return output(code)
    // Keep the example runnable offline. Only substitute embedded sample photos.
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90"><path fill="#cbd5e1" d="M0 0h120v90H0z"/><path fill="#64748b" d="M0 90l46-52 24 26 18-20 32 46z"/></svg>'
    return output(
      code.replace(
        /data:image\/(?:avif|jpeg|png);base64,[A-Za-z0-9+/=]+/g,
        "data:image/svg+xml," + encodeURIComponent(svg)
      )
    )
  }

  async function runTool({ name, inputSchema }, args = {}) {
    const error = validate(inputSchema, args)
    if (error) return invalid(error)
    if (name === "get_guide") return output(await preview(guides[args.name]))
    if (name === "get_icons") {
      if (!args.names)
        return json(
          Object.keys(registry).filter((name) =>
            name.toLowerCase().includes(args.query?.toLowerCase() ?? "")
          )
        )
      if (!args.framework || args.query)
        return invalid(
          "Choose a framework and exact names without a search query."
        )
      const selected = [
        ...new Set(args.names.split(",").map((n) => n.trim())),
      ].sort()
      if (selected.some((n) => !Object.hasOwn(registry, n)))
        return invalid(
          "Unknown icon. Use get_icons without names to list supported icons."
        )
      return json({ "icons.ts": iconModule(args.framework, selected) })
    }
    if (name === "list_components") return output(names.join("\n"))
    if (name === "get_layout") {
      const { name: id, framework, format = "standalone" } = args
      const ext = "." + frameworks[framework].extension
      if (format === "example") {
        const examples = JSON.parse(
          await preview(framework + "-layout-examples.json")
        )
        const item = examples[id]
        const key =
          (item.kind === "layout-example" ? "layout-example-" : "block-") +
          item.name
        return json({
          [key + ext]: await preview(framework + "-" + key + "-standalone.txt"),
        })
      }
      const files = {
        [format === "standalone" ? id + ext : projectFile(id + ext)]:
          await preview(
            framework +
              "-" +
              id +
              (format === "standalone" ? "-standalone" : "-modular") +
              ".txt"
          ),
      }
      if (format === "files") {
        const key = framework + "-" + id
        if (
          Object.hasOwn(
            JSON.parse(await preview(framework + "-icon-index.json")),
            key
          )
        )
          files["spanui/icons.ts"] = await preview(key + "-icons.txt")
        const layouts = JSON.parse(await preview(framework + "-layouts.json"))
        for (const part of layouts[id]) {
          if (!layoutIds.includes(part) && !names.includes(part))
            return invalid("Unknown dependency in layout.")
          files[projectFile(part + ext)] = await preview(
            framework + "-" + part + projectSuffix(part)
          )
        }
      }
      return json(files)
    }
    if (name === "get_form_module") {
      const { framework, name: id } = args
      if (framework === "javascript") {
        if (id === "use-form")
          return invalid(
            "Use form-validation and createForm in plain JavaScript."
          )
        return json({
          [id + ".js"]: await preview(
            (args.format === "standalone" ? "forms/single/" : "forms/") +
              id +
              ".js"
          ),
        })
      }
      return json({
        [id + ".ts"]: await preview(
          args.format === "standalone"
            ? framework + "-module-" + id + "-standalone.txt"
            : formFile(framework, id)
        ),
      })
    }
    if (name === "get_page") return getPage(args)
    const {
      name: id,
      framework = defaultFramework,
      example,
      variant,
      includeAssets,
    } = args
    if (name === "search_components" || name === "describe_component") {
      const index = await loadIndex()
      if (name === "search_components")
        return json(search(index, args, { blocks, pages }))
      if (!Object.hasOwn(index, id))
        return invalid("Unknown component. Try search_components.")
      const { description, usage } = index[id]
      const { examples, ...api } = index[id][framework]
      return json({
        name: id,
        framework,
        description,
        ...api,
        usage: api.usage ?? usage,
        variants: examples.map((item) => item.suffix),
      })
    }
    if (!names.includes(id))
      return invalid("Unknown component. Try search_components.")
    const prefix = framework + "-" + id
    if (framework === "html") {
      const { file, files, examples } = JSON.parse(
        await preview(prefix + "-manifest.json")
      )
      if (name === "list_examples") return json(examples)
      const item = examples.find((item) => item.suffix === variant)
      if (variant !== undefined && !item)
        return invalid("Unknown HTML variant. Try list_examples.")
      const key = item ? prefix + "--" + item.suffix : prefix
      const format = args.format ?? "standalone"
      if (format === "standalone") return output(await preview(key + ".txt"))
      if (format === "manifest")
        return json({ entry: file, components: files.slice(1) })
      const html = await preview(key + "-modular.txt")
      if (format === "modular") return output(html)
      const result = { [file]: html }
      for (const asset of files.slice(1)) {
        result[asset] = await preview(
          prefix + "-" + asset.split(".").at(-1) + ".txt"
        )
      }
      return json(result)
    }
    const ext = "." + frameworks[framework].extension
    const usage = example || variant !== undefined
    const format = args.format ?? (usage ? "modular" : "standalone")
    let key = prefix
    let entry = id + ext
    let parts
    let hasIcons = false
    if (name === "list_examples" || variant !== undefined) {
      const variants = JSON.parse(await preview(prefix + ".json"))
      if (name === "list_examples")
        return json(variants.map(({ suffix, title }) => ({ suffix, title })))
      const item = variants.find((item) => item.suffix === variant)
      if (!item) return invalid("Unknown variant. Try list_examples.")
      key += "--" + item.suffix
      entry = id + "." + item.suffix + ext
      parts = item.parts
    } else if (example) {
      key += "-demo"
      entry = id + ".demo" + ext
    }
    if (format === "standalone")
      return exampleCode(await preview(key + "-standalone.txt"), includeAssets)
    if (format === "manifest" || format === "files") {
      if (!parts) {
        const manifest = JSON.parse(await preview(prefix + "-manifest.json"))
        parts = usage ? manifest.parts : manifest.dependencies
      }
      if (!parts.every((part) => names.includes(part)))
        return invalid("Unknown local component.")
      hasIcons = Object.hasOwn(
        JSON.parse(await preview(framework + "-icon-index.json")),
        key
      )
      if (format === "manifest")
        return json({
          entry,
          components: [
            ...parts.map((part) => part + ext),
            ...(hasIcons ? ["icons.ts"] : []),
          ],
        })
    }
    const code = usage
      ? await preview(key + ".txt")
      : await componentFile(framework, entry)
    const result = exampleCode(code, includeAssets)
    if (format === "modular") return result
    const files = { [entry]: result.content[0].text }
    for (const part of parts)
      files[part + ext] = await componentFile(framework, part + ext)
    if (hasIcons) files["icons.ts"] = await preview(key + "-icons.txt")
    return json(files)
  }
  let initialized = stateless
  return async function handle(request) {
    const { method, params, id } = request ?? {}
    const response = { jsonrpc: "2.0", id: id ?? null }
    const error = (code, message) => ({ ...response, error: { code, message } })
    if (request?.jsonrpc !== "2.0" || typeof method !== "string")
      return error(-32600, "Invalid request")
    if (id === undefined) {
      if (!stateless && method === "notifications/initialized")
        initialized = true
      return
    }
    let result
    if (method === "initialize") {
      const protocolVersion = versions.includes(params?.protocolVersion)
        ? params.protocolVersion
        : versions[0]
      result = {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: "spanui", version: "1.2.0" },
        instructions:
          "Use get_guide for the library index or skill. SpanUI Create at /create previews and exports themes. React and Vue include layouts and widgets by default. New CLI installs use src/spanui/components/ and src/spanui/layouts/ by default (spanui/components/ for HTML). Initialization is optional. Preserve existing project directories. Use npx spanui@latest add components for all components without layouts, npx spanui@latest add layout/grid for one layout or npx spanui@latest add layouts for all. Check spanui.json first. Search by intent and framework (react, vue, svelte, angular or html), inspect describe_component, then fetch only the SpanUI component or example needed. Use get_component format manifest to check local imports, files to read them together or standalone for one file. For blocks and pages check the manifest first. No additional runtime packages or Tailwind required.",
      }
    } else if (method === "ping") result = {}
    else if (!initialized) return error(-32002, "Initialize first")
    else if (method === "tools/list") result = { tools }
    else if (method === "tools/call") {
      const tool = tools.find((tool) => tool.name === params?.name)
      if (!tool || params.arguments === null)
        return error(-32602, "Invalid tool call")
      try {
        result = await runTool(tool, params.arguments)
      } catch (error) {
        if (error.code !== "ENOENT") throw error
        result = invalid(
          "Missing SpanUI files. Run npm run generate from the SpanUI repository root."
        )
      }
    } else return error(-32601, "Method not found")
    return { ...response, result }
  }
}
