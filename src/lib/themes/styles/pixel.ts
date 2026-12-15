import type { StyleDefinition } from "../tokens.ts"

export const Pixel: StyleDefinition = {
  defaults: {
    base: "Paper",
    primary: "#ff8045",
    font: "Pixelify Sans",
    radius: "None",
    mode: "Light",
  },
  keywords: "game 8-bit retro arcade",
  tokens: {
    panelBorder: "3px solid var(--foreground)",
    cardShadow:
      "0 -3px 0 -1px var(--foreground), 0 3px 0 -1px var(--foreground), -3px 0 0 -1px var(--foreground), 3px 0 0 -1px var(--foreground), 6px 6px var(--foreground)",
    buttonHeight: "2.25rem",
    buttonShadow: "3px 3px var(--foreground), inset 0 -3px #0002",
    progressHeight: "1rem",
  },
  rules: ({ scope, panel, title, button, outlinedControls, sliderThumb }) => `
${scope} {
  --background: light-dark(#bdcff9, #182047);
  --foreground: light-dark(#23194a, #f8eaca);
  --card: color-mix(in srgb, var(--secondary) 15%, light-dark(#fff1d2, #1d163a));
  --muted: color-mix(in srgb, var(--foreground) 9%, var(--card));
  --muted-foreground: light-dark(#503b70, #c3bddf);
  --tile: light-dark(#a8beed, #202b58);
  background-image: conic-gradient(var(--tile) 25%, transparent 0 50%, var(--tile) 0 75%, transparent 0);
  background-size: 36px 36px;
  font-weight: 500;
}
${outlinedControls}
${panel} {
  outline: 3px solid var(--card);
  outline-offset: -6px;
}
${title} {
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0;
  line-height: 1.1;
  text-transform: uppercase;
}
${scope} .ui-badge {
  border: 2px solid var(--foreground);
  border-radius: var(--radius);
  font-weight: 700;
}
${button}:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow: inset 0 3px #0002;
}
${scope} :is(.ui-progress, .ui-switch, .ui-checkbox), ${scope} .ui-switch::before {
  border-radius: min(var(--radius), 4px);
}
${scope} .ui-progress {
  border: 2px solid var(--foreground);
  background: var(--muted);
  mask-image: repeating-linear-gradient(90deg, black 0 16px, transparent 16px 19px);
}
${scope} .ui-slider { background-size: 100% 6px; }
${sliderThumb(`
  border-radius: 0;
  border: 2px solid var(--foreground);
  background: var(--primary);
  width: 0.875rem;
  height: 1rem;
  box-shadow: 2px 2px var(--foreground);
`)}
${scope} .ui-chart rect { stroke: var(--foreground); stroke-width: 2; rx: 0; }
`,
}
