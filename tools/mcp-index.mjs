// Build-time only. Keep TypeScript and the Vue compiler out of the MCP server.
import assert from "node:assert/strict"
import { parse } from "@vue/compiler-sfc"
import ts from "typescript"

export function readCatalog(source) {
  const file = ts.createSourceFile("catalog.ts", source, ts.ScriptTarget.Latest)
  const catalog = {}
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const { name, initializer } of statement.declarationList
      .declarations) {
      if (!["standalone", "standaloneDescriptions"].includes(name.text))
        continue
      catalog[name.text] = Object.fromEntries(
        initializer.properties.map(({ name, initializer }) => {
          assert.ok(ts.isStringLiteralLike(initializer), name.text)
          return [name.text, initializer.text]
        })
      )
    }
  }
  return catalog
}

const printer = ts.createPrinter({ removeComments: true })
export function componentApi(filename, source, demo) {
  const vue = filename.endsWith(".vue")
  const sfc = vue ? parse(source, { filename }).descriptor : null
  const script = vue
    ? [sfc.script?.content, sfc.scriptSetup?.content].join("\n")
    : source
  const file = ts.createSourceFile(
    vue ? "setup.ts" : filename,
    script,
    ts.ScriptTarget.Latest
  )
  const print = (node) =>
    printer
      .printNode(ts.EmitHint.Unspecified, node, file)
      .replace(/\s*\r?\n\s*/g, " ")
      .trim()
  const moduleName = "./" + filename.replace(/\.tsx$/, "")
  const api = {
    file: filename,
    import: demo
      .split(/\r?\n/)
      .find(
        (line) =>
          line.startsWith("import ") &&
          line.endsWith(' from "' + moduleName + '"')
      ),
  }
  assert.ok(api.import, filename)
  const types = {}
  const events = new Set()
  if (vue) {
    api.roots = sfc.template.ast.children
      .map((node) => node.tag)
      .filter(Boolean)
    const slots = new Set()
    for (const match of sfc.template.content.matchAll(/<slot\b([^>]*)>/g))
      slots.add(match[1].match(/\bname="([^"]+)"/)?.[1] ?? "default")
    if (slots.has("default")) api.slot = "default"
    if (slots.size) api.slots = [...slots]
  }
  function visit(node) {
    if (ts.isTypeAliasDeclaration(node))
      types[node.name.text] = print(node.type)
    if (
      ts.isFunctionDeclaration(node) &&
      node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      if (!vue && /^[A-Z]/.test(node.name.text)) {
        api.props = print(node.parameters[0].type)
      } else {
        api.helper =
          node.name.text + "(" + node.parameters.map(print).join(", ") + ")"
      }
    }
    if (vue && ts.isCallExpression(node)) {
      const macro = node.expression.text
      if (macro === "defineProps") api.props = print(node.typeArguments[0])
      if (macro === "defineEmits") api.emits = print(node.typeArguments[0])
      if (macro === "defineModel") {
        const key = node.arguments[0]?.text
        api.model = {
          binding: key ? "v-model:" + key : "v-model",
          type: print(node.typeArguments[0]),
        }
      }
    }
    if (ts.isNewExpression(node) && node.expression.text === "CustomEvent") {
      const event = node.arguments?.[0]?.text
      if (event && !event.startsWith("pureui:")) events.add(event)
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  if (!vue) assert.ok(api.props, filename)
  if (events.size) api.domEvents = [...events]
  if (Object.hasOwn(types, api.props)) {
    const key = api.props
    api.props = types[key]
    delete types[key]
  }
  if (Object.keys(types).length) api.types = types
  // Preserve the exact TS declaration alongside machine-readable local options.
  const schema = { properties: {}, events: {}, inherited: [] }
  const parsed = ts.createSourceFile(
    "props.ts",
    "type Props=" + (api.props || "{}"),
    ts.ScriptTarget.Latest,
    true
  )
  const collect = (node) => {
    if (ts.isIntersectionTypeNode(node)) return node.types.forEach(collect)
    if (!ts.isTypeLiteralNode(node)) {
      schema.inherited.push(node.getText(parsed))
      return
    }
    for (const prop of node.members) {
      if (!prop.name || !prop.type) continue
      const key = prop.name.text
      const info = {
        type: prop.type.getText(parsed),
        required: !prop.questionToken,
      }
      if (/^on[A-Z]/.test(key)) schema.events[key] = info
      else schema.properties[key] = info
    }
  }
  collect(parsed.statements[0].type)
  for (const name of events) schema.events[name] = { type: "CustomEvent" }
  if (api.model) {
    const key = api.model.binding.split(":")[1] ?? "modelValue"
    schema.properties[key] = { type: api.model.type, required: false }
    schema.events["update:" + key] = { type: api.model.type }
  }
  if (api.emits) {
    const emitted = ts.createSourceFile(
      "emits.ts",
      "type Events=" + api.emits,
      ts.ScriptTarget.Latest,
      true
    )
    for (const event of emitted.statements[0].type.members ?? []) {
      const key = event.name?.text ?? event.parameters?.[0]?.type?.literal?.text
      if (key) schema.events[key] = { type: event.getText(emitted) }
    }
  }
  api.schema = schema
  return api
}
