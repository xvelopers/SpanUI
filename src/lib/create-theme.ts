import { styleRegistry, styles, type Preset } from "./themes/index.ts"
import { themeCSS, themeFonts } from "./themes/generator.ts"
import {
  advancedColors,
  bases,
  colors,
  fontAsset,
  fonts,
  iconSets,
  keys,
  modes,
  radii,
} from "./themes/tokens.ts"

export { styleRegistry, styles, themeCSS, themeFonts, type Preset }
export {
  bases,
  colors,
  fonts,
  iconSets,
  keys,
  modes,
  radii,
  fontAsset,
  palette,
} from "./themes/tokens.ts"

export function fontPath(font: Preset["font"]) {
  return "/standalone/" + fontAsset(font) + "-latin-wght-normal.woff2"
}

// The CLI and Create ZIPs ship the same stylesheet, relative URLs and licenses.
export function themeBundle(p: Preset) {
  const path = (font: Preset["font"]) => "fonts/" + fontAsset(font) + ".woff2"
  return {
    css: themeCSS(p, ":root", path),
    faces: themeFonts(p).map((font, index) => ({
      src: fontPath(font),
      path: path(font),
      license: "/standalone/" + fontAsset(font) + "-license.txt",
      licensePath:
        "fonts/" + (index ? fontAsset(font) + "-license.txt" : "LICENSE.txt"),
    })),
  }
}

// Keep the picker, overview and component frames in sync without exporting their backdrop.
export function previewCSS(p: Preset, scope: string) {
  const css = themeCSS(p, scope, fontPath)
  // Imported sites supply their own canvas color. Keep it in both previews.
  if (p.imported || p.overrides?.background) return css
  const background = styleRegistry[p.style].previewBackground
  return background ? css + `\n${scope} { background: ${background}; }\n` : css
}

export const initial: Preset = {
  style: "Default",
  ...styleRegistry.Default.defaults,
  chart: "Auto",
  icons: "Lucide",
}

// Carry over values that differ from the previous starter, except the style's radius.
export function changeStyle(p: Preset, style: Preset["style"]): Preset {
  const previous = { ...initial, ...styleRegistry[p.style].defaults }
  const next = { ...initial, ...styleRegistry[style].defaults }
  return {
    ...p,
    ...(p.imported ? { imported: undefined } : {}),
    style,
    base: p.base === previous.base ? next.base : p.base,
    primary: p.primary === previous.primary ? next.primary : p.primary,
    font: p.font === previous.font ? next.font : p.font,
    mode: p.mode === previous.mode ? next.mode : p.mode,
    radius: next.radius,
  }
}

// Keep the wire format independent of object spread and registry order.
const fields = [
  "style",
  "base",
  "primary",
  "chart",
  "font",
  "icons",
  "radius",
  "mode",
] as const
const choices = {
  style: styles,
  base: keys(bases),
  primary: keys(colors),
  chart: ["Auto", ...keys(colors)],
  font: fonts,
  icons: iconSets,
  radius: keys(radii),
  mode: modes,
}
const importedColors = [
  "background",
  "foreground",
  "muted",
  "surface",
  "border",
  "ink",
] as const
const importedSizes = ["cardRadius", "buttonRadius", "height"] as const
const menuColors = ["background", "foreground", "hover"] as const
const menuSizes = [
  ["radius", 0, 32],
  ["padding", 0, 16],
  ["itemRadius", 0, 24],
  ["itemHeight", 24, 56],
] as const
const importLength = importedColors.length + importedSizes.length
const extendedLength = importLength + 1 + menuColors.length + menuSizes.length
export function encode(p: Preset) {
  const core = fields.map((k) => p[k]).join(".")
  const t = p.imported
  const source = t
    ? "." +
      [
        t.mode,
        ...importedColors.map((k) => t[k]),
        ...importedSizes.map((k) => t[k]),
        ...(t.controlRadius != null || t.menu
          ? [
              t.controlRadius,
              ...menuColors.map((k) => t.menu?.[k]),
              ...menuSizes.map(([k]) => t.menu?.[k]),
            ]
          : []),
      ].join(".")
    : ""
  const custom = advancedColors.map((key) => p.overrides?.[key])
  return core + source + (custom.some(Boolean) ? "~" + custom.join(".") : "")
}
// The URL is untrusted. Only allow known options and complete RGB hex values.
export function decode(value: unknown): Preset {
  const [base, custom] = typeof value === "string" ? value.split("~") : [""]
  const parts = base.split(".")
  // A short link such as ?preset=Sketch starts with its full palette and typeface.
  const style = styles.find((name) => name === parts[0]) ?? initial.style
  const p = changeStyle(initial, style)
  fields.forEach((key, i) => {
    const choice = parts[i]
    if (
      (choices[key] as readonly string[]).includes(choice) ||
      ((key === "primary" || key === "chart") &&
        /^#[a-f0-9]{6}(?:[a-f0-9]{2})?$/i.test(choice))
    )
      Object.assign(p, { [key]: choice })
  })
  const [mode, ...values] = parts.slice(fields.length)
  if (
    (mode === "Light" || mode === "Dark") &&
    (values.length === importLength || values.length === extendedLength)
  ) {
    const imported: NonNullable<Preset["imported"]> = { mode }
    importedColors.forEach((key, i) => {
      if (/^#[a-f0-9]{6}$/i.test(values[i])) imported[key] = values[i]
    })
    importedSizes.forEach((key, i) => {
      const value = values[importedColors.length + i]
      if (
        /^\d{1,3}$/.test(value) &&
        (key !== "height" || (+value >= 28 && +value <= 64))
      )
        imported[key] = Number(value)
    })
    if (values.length === extendedLength) {
      const [radius, ...extra] = values.slice(importLength)
      if (/^\d{1,2}$/.test(radius) && +radius <= 24)
        imported.controlRadius = +radius
      const menu: NonNullable<typeof imported.menu> = {}
      menuColors.forEach((key, i) => {
        if (/^#[a-f0-9]{6}$/i.test(extra[i])) menu[key] = extra[i]
      })
      menuSizes.forEach(([key, min, max], i) => {
        const n = extra[menuColors.length + i]
        if (/^\d{1,2}$/.test(n) && +n >= min && +n <= max) menu[key] = +n
      })
      if (Object.keys(menu).length) imported.menu = menu
    }
    p.imported = imported
  }
  const overrides = custom?.split(".")
  if (overrides?.length === advancedColors.length) {
    advancedColors.forEach((key, index) => {
      const color = overrides[index]
      if (/^#[a-f0-9]{6}(?:[a-f0-9]{2})?$/i.test(color)) {
        p.overrides ??= {}
        p.overrides[key] = color
      }
    })
  }
  return p
}
export function shuffle(mode: Preset["mode"]) {
  const values = fields.map((key) => {
    const list = choices[key]
    return list[Math.floor(Math.random() * list.length)]
  })
  return { ...decode(values.join(".")), mode, chart: "Auto" as const }
}
