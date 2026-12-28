import type { Preset } from "../index.ts"
import { bases, palette, type StyleDefinition } from "../tokens.ts"

// Keep the neutral preset independent of other styles that use the same base.
export function isDefaultNeutral(p: Preset) {
  return p.style === "Default" && p.base === "Neutral" && !p.imported
}

export function themeBase(p: Preset) {
  return isDefaultNeutral(p)
    ? [
        "#0a0a0a",
        "#737373",
        "#f5f5f5",
        "#262626",
        "#171717",
        "#0a0a0a",
        "#a1a1a1",
      ]
    : bases[p.base]
}

export function themePalette(p: Preset, value: Preset["primary"]) {
  return isDefaultNeutral(p) && value === "Neutral"
    ? ["#171717", "#e5e5e5"]
    : palette(value)
}

export const Default: StyleDefinition & {
  defaults: Required<StyleDefinition["defaults"]>
} = {
  defaults: {
    base: "Neutral",
    primary: "Neutral",
    font: "Geist",
    radius: "Medium",
    mode: "System",
  },
  tokens: {
    cardSpace: "1rem",
    cardRadiusScale: 1.4,
    cardShadow:
      "0 0 0 1px color-mix(in srgb, var(--foreground) 10%, transparent)",
    buttonHeight: "2rem",
  },
  previewBackground: `
    radial-gradient(ellipse 94% 52% at 20% 118%, #417edd55 99%, transparent 100%),
    radial-gradient(ellipse 102% 76% at 101% 116%, #84baff88 99%, transparent 100%),
    linear-gradient(145deg, light-dark(#b4d7ff, #214270), light-dark(#e2f5ff, #182945))`,
}
