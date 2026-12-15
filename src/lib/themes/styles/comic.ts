import type { StyleDefinition } from "../tokens.ts"

export const Comic: StyleDefinition = {
  defaults: {
    base: "Neutral",
    primary: "Lemon",
    font: "Playpen Sans",
    radius: "Large",
    mode: "Light",
  },
  keywords: "pop art speech bubble halftone",
  tokens: {
    panelBorder: "3px solid var(--foreground)",
    cardShadow: "5px 5px var(--foreground)",
    buttonShadow: "2px 3px var(--foreground)",
    buttonHeight: "2.375rem",
    progressHeight: "0.875rem",
    pillButtons: true,
  },
  rules: ({
    scope,
    panel,
    title,
    button,
    field,
    outlinedControls,
    sliderThumb,
  }) => `
${scope} {
  --background: light-dark(#6ce0fa, #0d344a);
  --card: color-mix(in srgb, var(--secondary) 20%, light-dark(#fffdf2, #15141e));
  --muted: color-mix(in srgb, var(--card) 76%, var(--background));
  --muted-foreground: light-dark(#414155, #c2d7de);
  --comic-edge: min(var(--radius), 16px);
  --comic-corner: calc(var(--comic-edge) * 0.3);
  background-image: radial-gradient(light-dark(#24359155, #82f2ff3d) 1.15px, transparent 1.3px);
  background-size: 5px 5px;
}
${outlinedControls}
${panel} {
  border-radius: calc(var(--comic-edge) * 1.4) var(--comic-corner) calc(var(--comic-edge) * 1.25) var(--comic-corner);
}
${title} {
  font-size: 1.125rem;
  font-weight: 800;
  font-style: italic;
  text-transform: uppercase;
  letter-spacing: -0.035em;
  line-height: 1.25;
}
${field} {
  border-radius: var(--comic-corner) var(--comic-edge) var(--comic-corner) var(--comic-edge);
}
${scope} .ui-badge:is([data-variant="default"], [data-variant="secondary"], [data-variant="outline"]) {
  border: 2px solid var(--foreground);
  box-shadow: 2px 2px var(--foreground);
  font-weight: 800;
  transform: rotate(4deg);
}
${button}:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow: none;
}
${scope} .ui-progress {
  border: 2px solid var(--foreground);
  background: var(--muted);
  box-shadow: 2px 2px var(--foreground);
}
${scope} .ui-switch { box-shadow: 1px 2px var(--foreground); }
${scope} .ui-switch::before { box-shadow: inset 0 0 0 1px var(--foreground); }
${sliderThumb(`
  background: var(--primary);
  border: 2px solid var(--foreground);
  box-shadow: 2px 2px var(--foreground);
  width: 1rem;
  height: 1rem;
`)}
${scope} .ui-chart rect { stroke: var(--foreground); stroke-width: 2; }
`,
}
