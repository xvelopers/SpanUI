import { hardEdges, type StyleDefinition } from "../tokens.ts"

export const Brutalist: StyleDefinition = {
  defaults: {
    base: "Neutral",
    primary: "Lemon",
    font: "Inter",
    radius: "Small",
    mode: "Light",
  },
  tokens: {
    ...hardEdges,
    cardShadow: "5px 5px var(--foreground)",
    progressHeight: "1rem",
  },
  rules: ({ scope, title, field, button, selectedTab }) => `
${scope} {
  --background: light-dark(#f2edff, #191623);
  --border: var(--foreground);
  --input: var(--foreground);
}
${button}, ${field}, ${scope} .ui-badge, ${scope} .ui-progress {
  border: var(--panel-border);
}
${title} {
  font-size: 1.125rem;
  font-weight: 850;
  letter-spacing: -0.035em;
}
${button}, ${scope} .ui-badge, ${scope} .ui-label {
  font-weight: 750;
}
${button}:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow: none;
}
${scope} .ui-button[data-variant="default"]:hover {
  background: var(--primary);
  box-shadow: 3px 3px var(--foreground);
}
${scope} .ui-button[data-variant="link"] {
  color: var(--foreground);
  text-decoration: underline 3px var(--primary);
}
${scope} :is(.ui-button, .ui-input, .ui-select, .ui-textarea, .ui-switch, .ui-checkbox):focus-visible {
  outline: 2px solid var(--foreground);
  outline-offset: 3px;
}
${scope} .ui-badge, ${scope} .ui-progress {
  border-radius: min(var(--radius), 6px);
}
${selectedTab} {
  background: var(--primary);
  color: var(--primary-foreground);
  box-shadow: inset 0 0 0 2px var(--foreground);
}
${scope} .ui-chart rect { stroke: var(--foreground); stroke-width: 2; rx: 0; }
`,
}
