import type { StyleDefinition } from "../tokens.ts"

export const Racing: StyleDefinition = {
  keywords: "game arcade hud",
  defaults: {
    base: "Slate",
    primary: "Volt",
    font: "Exo 2",
    radius: "None",
    mode: "Dark",
  },
  tokens: {
    panelBorder: "1px solid var(--border)",
    cardShadow: "0 6px 0 #02051730",
    buttonHeight: "2.375rem",
    progressHeight: "0.875rem",
  },
  rules: ({ scope, title, button, field, selectedTab, sliderThumb }) => `
${scope} {
  --background: light-dark(#e3e7fb, #08081b);
  --card: color-mix(in srgb, var(--secondary) 45%, light-dark(white, #100c24));
  --border: color-mix(in srgb, var(--foreground) 25%, var(--card));
  --input: color-mix(in srgb, var(--foreground) 45%, var(--card));
  --ring: light-dark(#3e27bb, #5af5ff);
  --stripe: light-dark(#c20b5e, #ff3b9b);
  --speed-lines: repeating-linear-gradient(110deg, transparent 0 4px, var(--stripe) 4px 8px);
  background-image: linear-gradient(120deg, #294cff1a, transparent 50%, #ff209716);
  font-variant-numeric: tabular-nums;
}
${scope} .ui-card {
  background-image: var(--speed-lines), linear-gradient(var(--primary), var(--primary));
  background-position: top right, top left;
  background-size: 4.5rem 5px, calc(100% - 4.5rem) 5px;
  background-repeat: no-repeat;
}
${title} {
  font-size: 1.125rem;
  font-weight: 900;
  font-style: italic;
  text-transform: uppercase;
  letter-spacing: -0.02em;
}
${field} {
  border-inline-start: 3px solid var(--stripe);
  background-color: var(--background);
}
${button}, ${scope} .ui-badge, ${selectedTab} {
  font-weight: 850;
  font-size: 0.8125rem;
  font-style: italic;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  border-radius: var(--radius);
}
${scope} .ui-button[data-variant="default"] {
  background-image: linear-gradient(110deg, transparent calc(100% - 9px), #101020 0 calc(100% - 5px), var(--stripe) 0);
}
${scope} .ui-button[data-variant="default"]:hover { background-color: var(--primary); }
${button}:hover:not(:disabled) {
  box-shadow: 0 3px var(--stripe);
}
${selectedTab} {
  color: var(--primary-foreground);
  background: var(--primary);
}
${scope} .ui-progress {
  border-radius: var(--radius);
  background: var(--border);
  mask-image: repeating-linear-gradient(108deg, black 0 10px, transparent 10px 13px);
}
${scope} .ui-switch, ${scope} .ui-switch::before {
  border-radius: min(var(--radius), 4px);
}
${scope} .ui-switch { transform: skewX(-12deg); margin-inline: 2px; }
${scope} .ui-button[data-variant="link"] {
  color: var(--foreground);
  text-decoration: underline 2px var(--stripe);
}
${sliderThumb(`
  border-radius: 0;
  transform: skewX(-12deg);
  background: var(--stripe);
  height: 1.1rem;
  width: 0.5rem;
`)}
${scope} .ui-chart rect { rx: 0; }
${scope} :is(.ui-button, .ui-input, .ui-textarea, .ui-select, .ui-switch):focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 3px;
}
`,
}
