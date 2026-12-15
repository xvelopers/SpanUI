import type { StyleDefinition } from "../tokens.ts"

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
  previewBackground: `
    radial-gradient(ellipse 94% 52% at 20% 118%, #417edd55 99%, transparent 100%),
    radial-gradient(ellipse 102% 76% at 101% 116%, #84baff88 99%, transparent 100%),
    linear-gradient(145deg, light-dark(#b4d7ff, #214270), light-dark(#e2f5ff, #182945))`,
}
