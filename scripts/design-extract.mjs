import { parse as html } from "parse5"
import parse from "css-tree/parser"
import walk from "css-tree/walker"
import { parse as color, formatHex } from "culori"
import {
  collectElements,
  inspectElements,
  lengthPx,
  resolveVars,
} from "./design-elements.mjs"

function rank() {
  const values = new Map()
  return {
    add(value, weight = 1) {
      values.set(value, (values.get(value) ?? 0) + weight)
    },
    top(count) {
      return [...values]
        .sort((a, b) => b[1] - a[1])
        .slice(0, count)
        .map(([v]) => v)
    },
  }
}

export function sources(text) {
  const sheets = new Set()
  const styles = []
  const root = html(text)
  const page = collectElements(root)
  const stack = [root]
  while (stack.length) {
    const node = stack.pop()
    if (node.attrs) {
      const attrs = Object.fromEntries(node.attrs.map((a) => [a.name, a.value]))
      if (
        node.tagName === "link" &&
        attrs.href &&
        attrs.rel?.toLowerCase().split(/\s+/).includes("stylesheet")
      )
        sheets.add(attrs.href)
      if (node.tagName === "style") styles.push(node.childNodes[0]?.value || "")
      if (attrs.name === "theme-color" && attrs.content?.length < 80)
        styles.push(":root{--theme-color:" + attrs.content + "}")
      if (attrs.style) styles.push(node.tagName + "{" + attrs.style + "}")
    }
    for (let i = (node.childNodes?.length ?? 0) - 1; i >= 0; i--)
      stack.push(node.childNodes[i])
  }
  // Spread the limited requests across chunks on sites with many stylesheets.
  const links = [...sheets]
  const sample =
    links.length <= 16
      ? links
      : [
          ...new Set([
            ...links.slice(0, 3),
            ...Array.from(
              { length: 12 },
              (_, k) => links[Math.floor((links.length * (k + 1)) / 16)]
            ),
            links.at(-1),
          ]),
        ]
  return {
    styles: styles.join("\n"),
    sheets: sample,
    total: links.length,
    page,
  }
}

function toHex(value) {
  if (
    value.length > 100 ||
    !/^(?:#|(?:rgb|hsl|lab|lch|oklch|oklab|hwb|color)a?\(|black$|white$)/i.test(
      value
    )
  )
    return
  try {
    const parsed = color(value)
    if (parsed && (parsed.alpha ?? 1) >= 0.65)
      return formatHex(parsed)?.toUpperCase()
  } catch {
    /* Invalid and unresolved color functions are common. */
  }
}
function light(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b
}

export function analyze(domain, sheets, page) {
  const colors = rank(),
    accents = rank(),
    faces = rank(),
    corners = rank(),
    gaps = rank(),
    backgrounds = rank()
  const rules = [],
    vars = new Map(),
    rootNames = new Set()
  for (const sheet of sheets) {
    if (!sheet) continue
    try {
      walk(
        parse(sheet, {
          parseValue: false,
          parseRulePrelude: false,
          parseAtrulePrelude: false,
        }),
        {
          visit: "Declaration",
          enter(node) {
            const value = node.value.value?.trim()
            if (!value || value.length > 180 || rules.length >= 30000) return
            const selector = this.rule?.prelude.value?.slice(0, 360) || ""
            const global = /^(html|body|:root|:host)(?:\s*,|$)/i.test(selector)
            if (
              node.property.startsWith("--") &&
              (!vars.has(node.property) ||
                (global && !rootNames.has(node.property)))
            ) {
              vars.set(node.property, value)
              if (global) rootNames.add(node.property)
            }
            rules.push([node.property.toLowerCase(), value, selector])
          },
        }
      )
    } catch {
      /* Skip malformed stylesheets. */
    }
  }
  const details = inspectElements(page, rules, vars, toHex)
  for (const [prop, raw, selector] of rules) {
    const v = resolveVars(raw, vars)
    const root = /^(html|body|:root|\*)(?:\s*,|$)/i.test(selector)
    const button = /button|btn|cta/i.test(selector)
    if (
      /^(font-family|--default-font-family|--font-(body|sans|primary|regular))$/.test(
        prop
      )
    ) {
      const name = v
        .split(",")[0]
        .replace(/["']/g, "")
        .trim()
        .replace(/ variable$/i, "")
      if (
        /^[\p{L}][\p{L}\d_ -]{1,39}$/u.test(name) &&
        !/icon|inherit|initial|unset|symbol|^lnum/i.test(name)
      )
        faces.add(
          name,
          prop === "--default-font-family"
            ? 200
            : root || prop.startsWith("--font-")
              ? 50
              : 1
        )
    }
    if (/radius|padding|^gap$|^--(space|spacing)-/.test(prop)) {
      for (const token of v.split(/\s+/)) {
        const size = token.match(/^(\d*\.?\d+)(px|rem)$/)
        if (!size) continue
        const n = Math.round(Number(size[1]) * (size[2] === "rem" ? 16 : 1))
        if (prop.includes("radius")) {
          if (n <= 9999) corners.add(n, button ? 10 : 1)
          break
        }
        if (n >= 2 && n <= 80) gaps.add(n)
      }
    }
    if (!/^(--|color$|background|border|fill$|stroke$)/.test(prop)) continue
    const hex = toHex(v)
    if (!hex || !/^#[A-F0-9]{6}$/.test(hex)) continue
    colors.add(hex)
    if (root && prop.startsWith("background")) backgrounds.add(hex, 10)
    if (prop === "--background" || prop === "--theme-color")
      backgrounds.add(hex)
    const channels = hex
      .slice(1)
      .match(/../g)
      .map((s) => parseInt(s, 16))
    const vivid = Math.max(...channels) - Math.min(...channels) > 38
    const strong = /(?:brand|accent|primary)(?:-color|-500|-600)?$/.test(prop)
    if (strong || vivid || (button && prop.startsWith("background")))
      accents.add(
        hex,
        (strong && vivid ? 75 : strong ? 10 : 0) +
          (button && prop.startsWith("background") ? 14 : 0) +
          (vivid ? 2 : 0)
      )
  }
  const bg = details.background ?? backgrounds.top(1)[0]
  const mode = bg && light(bg) < 115 ? "Dark" : "Light"
  const all = colors.top(30)
  const suitable = (hex) =>
    mode === "Light" ? light(hex) < 205 : light(hex) > 68
  const primary =
    details.action?.fill ??
    details.brand ??
    accents.top(25).find(suitable) ??
    all.find(suitable) ??
    all[0]
  if (!primary) return null
  const palette = [
    ...new Set([
      primary,
      details.foreground,
      bg,
      details.muted,
      details.border,
      details.surface,
      ...details.tiles.map((t) => t.color),
      details.brand,
      ...details.accents,
      ...all.slice(0, 6),
    ]),
  ]
    .filter(Boolean)
    .slice(0, 12)
  return {
    domain,
    name: domain,
    palette,
    typeface: faces.top(1)[0] ?? "",
    radius:
      details.action?.radius ??
      lengthPx(vars.get("--radius")) ??
      corners.top(1)[0] ??
      null,
    spacing: details.steps.length
      ? details.steps
      : gaps.top(6).sort((a, b) => a - b),
    details,
    mode,
  }
}
