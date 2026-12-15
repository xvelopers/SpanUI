import { styleRegistry, styles, type Preset } from "./themes/index.ts"
import { themeCSS } from "./themes/generator.ts"
import {
  bases,
  colors,
  fontAsset,
  fonts,
  iconSets,
  keys,
  modes,
  radii,
} from "./themes/tokens.ts"

export { styleRegistry, styles, themeCSS, type Preset }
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

function fontPath(p: Preset) {
  const name = fontAsset(p.font)
  return name ? "/standalone/" + name + "-latin-wght-normal.woff2" : ""
}

// Keep the picker, overview and component frames in sync without exporting their backdrop.
export function previewCSS(p: Preset, scope: string) {
  const css = themeCSS(p, scope, fontPath(p))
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
export function encode(p: Preset) {
  return fields.map((k) => p[k]).join(".")
}
// The URL is untrusted. Only allow known options and complete RGB hex values.
export function decode(value: unknown): Preset {
  const parts = typeof value === "string" ? value.split(".") : []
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
  return p
}
export function shuffle(mode: Preset["mode"]) {
  const values = fields.map((key) => {
    const list = choices[key]
    return list[Math.floor(Math.random() * list.length)]
  })
  return { ...decode(values.join(".")), mode, chart: "Auto" as const }
}
