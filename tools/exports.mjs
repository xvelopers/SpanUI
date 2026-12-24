import { frameworks } from "../components/frameworks.ts"
import { layoutIds, projectFile } from "../components/layouts.ts"
import { formModules } from "./form-files.mjs"
import { iconNames, stripIcons, iconModule } from "./icons.mjs"
import { blockStyles } from "./block-css.mjs"
import { createHash } from "node:crypto"
import assert from "node:assert/strict"
import { writeFile } from "node:fs/promises"
import { basename, posix } from "node:path"
import { transformSync } from "@babel/core"
import { compileScript, compileTemplate, parse } from "@vue/compiler-sfc"
import { build, transform } from "esbuild"
import { strToU8, zipSync } from "fflate"
import ts from "typescript"

// Bundling works on the flat source graph. Relocate imports only for editable files.
export function projectSource(file, source) {
  const dir = posix.dirname(file)
  return source.replace(
    /(\bfrom ["'])\.\/([\w-]+)(\.vue)?(["'])/g,
    (_, prefix, id, ext, quote) => {
      const target = formModules.includes(id)
        ? id
        : projectFile(id + (ext || ""))
      const path = posix.relative(dir, target)
      return prefix + (path.startsWith(".") ? path : "./" + path) + quote
    }
  )
}

export function vueModule(source, filename) {
  const { descriptor, errors } = parse(source, { filename })
  if (errors.length) throw errors[0]
  const id = "ui-" + basename(filename).replaceAll(".", "-")
  let script
  if (descriptor.scriptSetup) {
    script = compileScript(descriptor, { id, inlineTemplate: true }).content
  } else if (descriptor.script && !descriptor.template) {
    script = descriptor.script.content
  } else {
    const template = compileTemplate({
      id,
      source: descriptor.template.content,
      filename,
    })
    if (template.errors.length) throw template.errors[0]
    script = template.code + "\nexport default { render }"
  }
  return { script, styles: descriptor.styles.map(({ content }) => content) }
}

// Resolve only known local components. Keep each file once in dependency order.
export function createExports(
  framework,
  sources,
  destination,
  helpers = new Map()
) {
  const vue = framework === "vue"
  const ext = "." + frameworks[framework].extension
  const iconIndex = {}
  const modules = new Map()
  function dependencies(source) {
    const ordered = new Set()
    const active = new Set()
    function visit(code) {
      const scripts = vue
        ? [...code.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(
            (m) => m[1]
          )
        : [code]
      for (const script of scripts) {
        for (const { fileName } of ts.preProcessFile(script, true, true)
          .importedFiles) {
          if (fileName === framework || fileName === "./icons") continue
          const id = fileName.slice(2, vue ? -4 : undefined)
          assert.ok(
            fileName === "./" + id + (vue ? ".vue" : "") && sources.has(id),
            "Invalid import " + fileName
          )
          if (ordered.has(id)) continue
          assert.ok(!active.has(id), "Circular component import " + fileName)
          active.add(id)
          visit(sources.get(id))
          active.delete(id)
          ordered.add(id)
        }
      }
    }
    visit(source)
    return [...ordered]
  }
  const localImport = /^import .* from "\.\/[^"]+"\s*$/gm
  function inlineReact(source, parts, styles, icons) {
    const components = parts.map((id) => {
      // React deduplicates styles by href. A block's reduced stylesheet must
      // never claim the component's full stylesheet or another variant set.
      const css = styles?.get(id)
      const suffix =
        css === undefined
          ? ""
          : "-" + createHash("sha256").update(css).digest("hex").slice(0, 16)
      const body = stripIcons(sources.get(id))
        .replace(/(<style\s+href="[^"]+)"/g, "$1" + suffix + '"')
        .replace(
          /(const css = (?:\/\* CSS \*\/\s*)?\x60)[^\x60]*\x60/,
          (all, open) => (css !== undefined ? open + css + "`" : all)
        )
        .replace(localImport, "")
        .replace(/^"use client"\s*/, "")
        .replace(/^import \* as React from "react"\s*/m, "")
      const names = [...body.matchAll(/^export function (\w+)/gm)].map(
        (m) => m[1]
      )
      assert.ok(names.length, id)
      const exports = "{ " + names.join(", ") + " }"
      return (
        "const " +
        exports +
        " = (() => {\n" +
        body
          .replace(/^export /gm, "")
          .trim()
          .split("\n")
          .map((line) => (line ? "  " + line : line))
          .join("\n") +
        "\n  return " +
        exports +
        "\n})()"
      )
    })
    const code = stripIcons(source)
      .replace(localImport, "")
      .replace(/^"use client"\s*/, "")
      .replace(/^import \* as React from "react"\s*/m, "")
    return (
      [
        '"use client"',
        'import * as React from "react"',
        icons.replace(/^export /gm, ""),
        ...components,
        code.trim(),
      ].join("\n\n") + "\n"
    )
  }
  // Keep the component's public script setup types and template intact.
  function inlineVueComponent(source, parts) {
    const styles = []
    for (const id of parts) {
      const { descriptor } = parse(sources.get(id), { filename: id + ext })
      const name = id
        .split("-")
        .map((s) => (s === "otp" ? "OTP" : s[0].toUpperCase() + s.slice(1)))
        .join("")
      const dep = compileScript(descriptor, {
        id,
        inlineTemplate: true,
        genDefaultAs: name,
      })
      // The parent SFC compiler will emit its own _defineComponent, _openBlock,
      // and hoists. Rename bindings and their references before embedding.
      const { code } = transformSync(dep.content, {
        babelrc: false,
        configFile: false,
        parserOpts: { plugins: ["typescript"] },
        plugins: [
          () => ({
            visitor: {
              Program({ scope }) {
                for (const binding of Object.keys(scope.bindings)) {
                  if (binding.startsWith("_"))
                    scope.rename(binding, name + binding)
                }
              },
            },
          }),
        ],
      })
      source = source.replace(
        "import " + name + ' from "./' + id + '.vue"',
        () =>
          descriptor.scriptSetup.content.includes("import * as Vue from") &&
          source.includes("import * as Vue from")
            ? code.replace(/^import \* as Vue from "vue"/m, "")
            : code
      )
      styles.push(...descriptor.styles.map((s) => s.content))
    }
    return source.replace("</style>", () => styles.join("\n") + "\n</style>")
  }
  // Keep the editable template and setup in front. Bundle only the local
  // components, once per module, so Vue runtime-only apps can use the copy.
  async function inlineVueExample(source, parts, styles, icons) {
    const { descriptor } = parse(source, { filename: "Example.vue" })
    const script = descriptor.scriptSetup.content
    const imports = ts
      .createSourceFile("example.ts", script, ts.ScriptTarget.Latest, true)
      .statements.filter(
        (node) =>
          ts.isImportDeclaration(node) &&
          (node.moduleSpecifier.text.endsWith(".vue") ||
            node.moduleSpecifier.text === "./icons")
      )
    const symbols = imports
      .flatMap(({ importClause }) => {
        const named = importClause.namedBindings
        return [
          importClause.name?.text,
          ...(named && ts.isNamedImports(named)
            ? named.elements.map((item) => item.name.text)
            : []),
        ].filter(Boolean)
      })
      .join(", ")
    const setup = await transform(stripIcons(script).replace(localImport, ""), {
      loader: "ts",
      charset: "utf8",
      target: "es2022",
      tsconfigRaw: { compilerOptions: { verbatimModuleSyntax: true } },
    })
    for (const id of parts) {
      if (!modules.has(id))
        modules.set(id, vueModule(sources.get(id), id + ext))
    }
    const result = await build({
      stdin: {
        contents:
          imports.map((m) => m.getText()).join("\n") +
          "\nexport default {" +
          symbols +
          "}",
        loader: "ts",
        sourcefile: "Example.vue",
      },
      bundle: true,
      legalComments: "inline",
      format: "esm",
      write: false,
      external: ["vue"],
      charset: "utf8",
      plugins: [
        {
          name: "spanui",
          setup(builder) {
            builder.onResolve({ filter: /^\.\/icons$/ }, () => ({
              path: "icons",
              namespace: "icons",
            }))
            builder.onLoad({ filter: /.*/, namespace: "icons" }, () => ({
              contents: icons,
              loader: "ts",
            }))
            builder.onResolve({ filter: /^\.\/.*\.vue$/ }, (args) => ({
              path: args.path.slice(2, -4),
              namespace: "component",
            }))
            builder.onLoad(
              { filter: /.*/, namespace: "component" },
              ({ path }) => ({
                contents: modules.get(path).script,
                loader: "ts",
              })
            )
          },
        },
      ],
    })
    const css = [
      ...parts.flatMap((id) => styles?.get(id) ?? modules.get(id).styles),
      ...descriptor.styles.map((s) => s.content),
    ].join("\n")
    const js = result.outputFiles[0].text
      .replace(/import \* as (\w+) from "vue";/g, "const $1 = __vue;")
      .replace(
        /import \{([^}]+)\} from "vue";/g,
        (_, names) => "const {" + names.replaceAll(" as ", ": ") + "} = __vue"
      )
      .replace(/export \{\s*(\w+) as default\s*\};\s*$/, "return $1;")
    assert.match(js, /return \w+;$/)
    return [
      "<script setup>",
      "const { " + symbols + " } = spanuiComponents",
      setup.code.trim(),
      "</script>",
      "<template>" + descriptor.template.content + "</template>",
      "<!-- Bundled SpanUI components -->",
      "<script>",
      'import * as __vue from "vue"',
      "const spanuiComponents = (() => {",
      js,
      "})()",
      "</script>",
      "<style>",
      css,
      "</style>",
      "",
    ].join("\n")
  }
  async function emit(key, file, source, example) {
    // A framework-independent helper ships once in the ZIP and is inlined only for standalone copies.
    const helperFiles = new Map()
    function inlineHelpers(input) {
      return input.replace(
        /^import (?:type )?\{[^}]+\} from "\.\/([^"]+)"$/gm,
        (line, id) => {
          const helper = helpers.get(id)
          if (!helper) return line
          if (helperFiles.has(id + ".ts")) return ""
          helperFiles.set(id + ".ts", helper)
          const body = helper
            .replace(/^export \{[^}]+\}\s*$/gm, "")
            .replace(/^"use client"\s*/, "")
            .replace(/^import \* as React from "react"$/gm, "")
          return inlineHelpers(body)
        }
      )
    }
    const bundled = inlineHelpers(source)
    const parts = dependencies(bundled)
    const names = iconNames(
      [bundled, ...parts.map((id) => sources.get(id))].join("\n")
    )
    const icons = names.length ? iconModule(framework, names) : ""
    if (icons) {
      iconIndex[key] = names
      helperFiles.set("icons.ts", icons)
      await writeFile(destination + "/" + key + "-icons.txt", icons)
    }
    const styles = key.startsWith(framework + "-block-")
      ? await blockStyles(parts, source, sources, vue)
      : null
    let single =
      !parts.length && !icons
        ? bundled
        : !vue
          ? inlineReact(bundled, parts, styles, icons)
          : example
            ? await inlineVueExample(bundled, parts, styles, icons)
            : inlineVueComponent(bundled, parts)
    if (vue && !example && icons)
      single = stripIcons(single).replace(
        /<script\b[^>]*>/,
        (opening) => opening + "\n" + icons.replace(/^export /gm, "")
      )
    assert.equal(iconNames(single).length, 0, key)
    assert.equal(dependencies(single).length, 0, key)
    const layout = !example && layoutIds.includes(file.slice(0, -ext.length))
    const project = layout || /^(block-|page-|layout-example-)/.test(file)
    const entry = layout ? projectFile(file) : file
    const modular = project ? projectSource(entry, source) : source
    const archive = { [entry]: strToU8(modular) }
    for (const id of parts) {
      const name = project ? projectFile(id + ext) : id + ext
      const code = sources.get(id)
      archive[name] = strToU8(project ? projectSource(name, code) : code)
    }
    for (const [name, code] of helperFiles)
      archive[project ? projectFile(name) : name] = strToU8(code)
    const path = destination + "/" + key
    await Promise.all([
      writeFile(path + ".txt", example ? modular : single),
      writeFile(path + "-standalone.txt", single),
      writeFile(path + ".zip", zipSync(archive)),
    ])
    return { parts, single, modular, helperFiles: [...helperFiles.keys()] }
  }
  return { emit, iconIndex }
}
