import type { StyleDefinition } from "../tokens.ts"

export const Compact: StyleDefinition = {
  defaults: { radius: "Small" },
  previewBackground: `
    linear-gradient(#1b8c792a 1px, transparent 1px) center / 14px 14px,
    linear-gradient(90deg, #1b8c792a 1px, transparent 1px) center / 14px 14px,
    light-dark(#bbebdd, #163d39)`,
  tokens: { cardSpace: "0.875rem", buttonHeight: "1.75rem" },
}
