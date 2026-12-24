import { registry } from "../icons.mjs"
import assert from "node:assert/strict"
import { readdir, readFile } from "node:fs/promises"
import { format } from "prettier"

const groups = {}
for (const file of (await readdir(new URL(".", import.meta.url))).sort()) {
  if (!file.endsWith(".mjs") || ["index.mjs", "shared.mjs"].includes(file))
    continue
  const records = (await import("./" + file)).default
  for (const [id, examples] of Object.entries(records)) {
    assert.ok(!groups[id], "Duplicate example group: " + id)
    groups[id] = examples
  }
}

// Order and titles are part of the public documentation and MCP contract.
export async function inventory() {
  const data = await readFile(
    new URL("./catalog.json", import.meta.url),
    "utf8"
  )
  const catalog = JSON.parse(data)
  for (const [id, entries] of Object.entries(catalog)) {
    const suffixes = new Set(entries.map((entry) => entry.suffix))
    assert.equal(suffixes.size, entries.length, "Duplicate example in " + id)
    for (const suffix of Object.keys(groups[id] ?? {}))
      assert.ok(
        suffixes.has(suffix),
        "Missing catalog entry: " + id + "/" + suffix
      )
  }
  for (const id of Object.keys(groups))
    assert.ok(catalog[id], "Missing group: " + id)
  return catalog
}

function markup(html, vue) {
  if (vue)
    return html
      .replace(
        /<(Input|Slider|Textarea)\b([^>]*?) defaultValue=/g,
        "<$1$2 modelValue="
      )
      .replaceAll(
        / (\w+)=\{([^{}]+)\}/g,
        (_, k, v) => " :" + k + '="' + v + '"'
      )
      .replaceAll("defaultChecked", "checked")
      .replaceAll("defaultValue=", "value=")
      .replaceAll("htmlFor=", "for=")
      .replaceAll("className=", "class=")
  return html
    .replaceAll(/style="([^"]*)"/g, (_, s) => {
      const props = Object.fromEntries(
        s
          .split(";")
          .filter(Boolean)
          .map((rule) => {
            const i = rule.indexOf(":")
            if (i < 1) throw Error("Invalid style " + rule)
            const name = rule.slice(0, i).trim()
            return [
              name.startsWith("--")
                ? name
                : name.replace(/-([a-z])/g, (_, c) => c.toUpperCase()),
              rule.slice(i + 1).trim(),
            ]
          })
      )
      return "style={" + JSON.stringify(props) + "}"
    })
    .replaceAll("stroke-width=", "strokeWidth=")
    .replaceAll("stroke-linecap=", "strokeLinecap=")
    .replaceAll("stroke-linejoin=", "strokeLinejoin=")
}

export async function renderExample(id, entry, framework, base, definition) {
  const vue = framework === "vue"
  const raw = definition ?? groups[id]?.[entry.suffix]
  const item = typeof raw === "string" ? { body: raw } : raw
  let source
  if (!item && entry.suffix === "rtl") {
    const open =
      '<div dir="rtl" style="width:100%;display:grid;justify-items:center">'
    if (vue)
      source = base
        .replace("<template>", "<template>" + open)
        .replace(/<\/template>(?=\s*(?:<style|$))/, "</div></template>")
    else {
      const idx = base.lastIndexOf("  return ")
      const value = base.slice(idx + 9, base.lastIndexOf("\n}")).trim()
      source =
        base.slice(0, idx) +
        "  return " +
        markup(open, false) +
        (value.startsWith("(") ? value.slice(1, -1) : value) +
        "</div>\n}"
    }
  } else {
    assert.ok(item?.body, "Missing example: " + id + "/" + entry.suffix)
    const logic = item.logic ?? ""
    const setup = (vue ? item.vueSetup : item.setup) ?? item.setup ?? ""
    const template = vue ? (item.vue ?? item.body) : item.body
    const body =
      (item.css && !vue ? "<style>{blockStyles}</style>" : "") +
      markup(template, vue)
    const outer =
      '<div style="width:100%;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;gap:12px;font-size:14px;line-height:20px"'
    const mount = logic
      ? "function mount(root: HTMLDivElement){const controller=new AbortController();const {signal}=controller;" +
        logic +
        "\nreturn ()=>controller.abort()}"
      : ""
    const parts = new Set(item.parts ?? [id])
    // Include controls supplied by shared helpers in pages, blocks and examples.
    const icons = new Set(item.icons ?? [])
    for (const [, tag] of body.matchAll(/<([A-Z][a-zA-Z0-9]*)\b/g))
      if (Object.hasOwn(registry, tag)) icons.add(tag)
      else
        parts.add(
          tag
            .replace("OTP", "Otp")
            .replace(/([a-z])([A-Z])/g, "$1-$2")
            .toLowerCase()
        )
    const imports =
      (icons.size
        ? "import { " + [...icons].sort().join(", ") + ' } from "./icons"\n'
        : "") +
      [...parts]
        .map((part) => {
          const name = part
            .split("-")
            .map((s) => (s === "otp" ? "OTP" : s[0].toUpperCase() + s.slice(1)))
            .join("")
          return vue
            ? "import " + name + ' from "./' + part + '.vue"'
            : "import { " + name + ' } from "./' + part + '"'
        })
        .join("\n")
    if (vue)
      source =
        '<script setup lang="ts">\n' +
        imports +
        "\n" +
        setup +
        "\n" +
        (logic
          ? 'import {ref,onMounted,onUnmounted} from "vue"\n' +
            mount +
            "\nconst host=ref<HTMLDivElement>()\nlet dispose:(()=>void)|undefined\nonMounted(()=>{dispose=mount(host.value!)})\nonUnmounted(()=>dispose?.())"
          : "") +
        "\n</script>\n<template>" +
        outer +
        (logic ? ' ref="host"' : "") +
        ">" +
        body +
        "</div></template>"
    else
      source =
        (logic || item.client ? '"use client"\n' : "") +
        'import * as React from "react"\n' +
        imports +
        "\n" +
        setup +
        "\n" +
        mount +
        "\nexport default function Example(){\n" +
        (item.reactSetup ?? "") +
        "\n" +
        (logic
          ? "const host=React.useRef<HTMLDivElement>(null)\nReact.useEffect(()=>mount(host.current!),[])\n"
          : "") +
        "return (" +
        markup(outer, false) +
        (logic ? " ref={host}" : "") +
        ">" +
        body +
        "</div>)}"
  }
  if (item?.css) {
    const css = await format(item.css, { parser: "css" })
    if (vue) source += "\n<style>\n" + css + "</style>"
    else
      source = source.replace(
        "export default function Example",
        () =>
          "const blockStyles = /* CSS */ `\n" +
          css +
          "`\nexport default function Example"
      )
  }
  try {
    const code = await format(source, {
      parser: vue ? "vue" : "typescript",
      semi: false,
      htmlWhitespaceSensitivity: "ignore",
    })
    return {
      ...entry,
      code,
      height: item?.height ?? (entry.suffix === "rtl" ? 360 : 240),
    }
  } catch (e) {
    throw Error(id + "/" + entry.name + " " + e.message)
  }
}
