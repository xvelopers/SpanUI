import type { StyleDefinition } from "../tokens.ts"

export const Rounded: StyleDefinition = {
  defaults: { radius: "Large" },
  previewBackground: `
    radial-gradient(circle at 5% 8%, #fff5 0 18%, transparent 18.5%),
    radial-gradient(circle at 97% 22%, #9876ed66 0 22%, transparent 22.5%),
    radial-gradient(circle at 79% 106%, #ed8dcf73 0 32%, transparent 32.5%),
    linear-gradient(140deg, light-dark(#c2b5fa, #4a3e77), light-dark(#ffd5eb, #362243))`,
  tokens: {
    cardSpace: "1.5rem",
    cardRadiusScale: 2,
    buttonHeight: "2.5rem",
    pillButtons: true,
  },
}
