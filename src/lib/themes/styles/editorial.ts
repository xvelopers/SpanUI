import type { StyleDefinition } from "../tokens.ts"

export const Editorial: StyleDefinition = {
  defaults: {
    base: "Stone",
    primary: "Wine",
    font: "Fraunces",
    radius: "None",
    mode: "Light",
  },
  tokens: {
    panelBorder: "1px solid var(--border)",
    cardShadow: "none",
    progressHeight: "3px",
  },
  rules: ({ scope, panel, title, field, button, selectedTab }) => `
${scope} {
  --background: light-dark(#f4f0e7, #191510);
  --card: light-dark(#fffdf7, #221e1a);
  --secondary: light-dark(#f6f1e9, #302a24);
  --border: color-mix(in srgb, var(--foreground) 32%, var(--card));
  --input: color-mix(in srgb, var(--foreground) 60%, var(--card));
  font-variant-numeric: lining-nums;
}
${panel} { border-top: 3px double var(--foreground); }
${title} {
  font-size: 1.375rem;
  line-height: 1.15;
  letter-spacing: -0.045em;
  font-weight: 500;
}
${scope} .ui-card > header > p {
  font-style: italic;
}
${field} {
  border-width: 0 0 1px;
  padding-inline-start: 0;
}
${button}, ${scope} .ui-badge {
  font-size: 0.75rem;
  letter-spacing: 0.075em;
  text-transform: uppercase;
}
${scope} :is(.ui-badge, .ui-progress) {
  border-radius: var(--radius);
}
${scope} .ui-progress { background: var(--border); }
${selectedTab} {
  box-shadow: inset 0 -2px var(--primary);
}
${scope} .ui-chart rect { rx: 0; }
`,
}
