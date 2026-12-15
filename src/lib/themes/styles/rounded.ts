import type { StyleDefinition } from "../tokens.ts"

export const Rounded: StyleDefinition = {
  defaults: { radius: "Large" },
  mutedOverview: true,
  tokens: {
    cardSpace: "1.5rem",
    cardRadiusScale: 2,
    buttonHeight: "2.5rem",
    pillButtons: true,
  },
}
