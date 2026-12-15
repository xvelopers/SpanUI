import type { StyleDefinition } from "../tokens.ts"

export const Minimal: StyleDefinition = {
  defaults: { radius: "Small" },
  previewBackground: `
    repeating-linear-gradient(130deg, transparent 0 11px, #b6694230 11px 12px),
    linear-gradient(115deg, light-dark(#ffebd4, #423127), light-dark(#f2c6ac, #69412f))`,
  tokens: {
    borderContrast: 9,
    cardShadow: "none",
    cardBorder: "1px solid var(--border)",
  },
}
