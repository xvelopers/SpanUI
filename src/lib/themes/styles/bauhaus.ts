import type { StyleDefinition } from "../tokens.ts"

export const Bauhaus: StyleDefinition = {
  defaults: {
    base: "Neutral",
    primary: "Ink",
    font: "Figtree",
    radius: "None",
    mode: "Light",
  },
  keywords: "geometric primary shapes modernism",
  tokens: {
    panelBorder: "2px solid var(--foreground)",
    cardShadow: "none",
    buttonHeight: "2.375rem",
    progressHeight: "0.875rem",
  },
  rules: ({
    scope,
    title,
    button,
    outlinedControls,
    sliderThumb,
    progressFill,
  }) => `
${scope} {
  --background: light-dark(#ffd44a, #25211a);
  --card: color-mix(in srgb, var(--secondary) 20%, light-dark(#fff8e4, #171717));
  --muted: color-mix(in srgb, var(--background) 32%, var(--card));
  --muted-foreground: light-dark(#48402d, #d6cec2);
  --vermillion: light-dark(#c6311f, #ff745d);
  background-image: radial-gradient(circle at 0 42%, var(--vermillion) 0 23%, transparent 23.1%),
    linear-gradient(-54deg, var(--primary) 0 23%, transparent 23.1%);
}
${outlinedControls}
${title} {
  letter-spacing: -0.046em;
  font-weight: 900;
  font-size: 1.3125rem;
  line-height: 1.15;
}
${scope} .ui-card > header:first-child::before {
  content: "";
  width: 43px;
  height: 12px;
  margin-bottom: 0.45rem;
  background: radial-gradient(circle at 6px, var(--vermillion) 5.8px, transparent 6px),
    linear-gradient(var(--primary), var(--primary)) 15px 0 / 12px 12px no-repeat,
    linear-gradient(135deg, transparent 49%, var(--foreground) 50%) right / 12px 12px no-repeat;
}
${button}:hover:not(:disabled) { box-shadow: 3px 3px var(--foreground); }
${scope} .ui-badge[data-variant="default"] {
  background: var(--vermillion);
  color: light-dark(white, #181818);
  font-weight: 800;
}
${scope} .ui-switch:checked { background: var(--vermillion); }
${scope} .ui-switch:checked::before { background: light-dark(#fff8e4, #181818); }
${scope} .ui-progress {
  background: color-mix(in srgb, var(--foreground) 15%, var(--card));
  border-radius: 0 1rem 1rem 0;
}
${progressFill(`
  border-radius: 0 1rem 1rem 0;
`)}
${sliderThumb(`
  background: var(--vermillion);
  width: 1rem;
  height: 1rem;
  border: 2px solid var(--foreground);
`)}
${scope} .ui-chart rect { rx: 0; }
`,
}
