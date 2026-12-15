import type { StyleDefinition } from "../tokens.ts"

export const Minimal: StyleDefinition = {
  defaults: { radius: "Small" },
  mutedOverview: true,
  tokens: {
    borderContrast: 9,
    cardShadow: "none",
    cardBorder: "1px solid var(--border)",
  },
}
