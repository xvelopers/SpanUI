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
  mutedOverview: true,
}
