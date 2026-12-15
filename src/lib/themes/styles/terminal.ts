import type { StyleDefinition } from "../tokens.ts"

export const Terminal: StyleDefinition = {
  defaults: {
    base: "Forest",
    primary: "Mint",
    font: "Geist Mono",
    radius: "None",
    mode: "Dark",
  },
  tokens: {
    cardSpace: "1.125rem",
    panelBorder: "1px solid var(--border)",
    cardShadow: "3px 3px 0 var(--muted)",
    progressHeight: "0.625rem",
  },
  rules: ({ scope, title, field, button, selectedTab, sliderThumb }) => `
${scope} {
  --border: color-mix(in srgb, var(--primary) 36%, var(--card));
  --input: color-mix(in srgb, var(--primary) 50%, var(--card));
  --terminal-grid: color-mix(in srgb, var(--primary) 5%, transparent);
  background-image: linear-gradient(var(--terminal-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--terminal-grid) 1px, transparent 1px);
  background-size: 24px 24px;
  caret-color: var(--primary);
}
${title} {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--primary);
  letter-spacing: -0.025em;
}
${title}::before {
  content: "> " / "";
}
${field} {
  background-color: var(--background);
}
${button}, ${scope} .ui-badge {
  font-weight: 600;
  font-size: 0.8125rem;
}
${scope} .ui-button[data-variant="outline"] {
  color: var(--primary);
  border-color: currentColor;
}
${selectedTab} {
  background: var(--primary);
  color: var(--primary-foreground);
}
${scope} :is(.ui-badge, .ui-switch, .ui-checkbox, .ui-progress),
${scope} .ui-switch::before {
  border-radius: min(var(--radius), 4px);
}
${scope} .ui-progress {
  background: var(--border);
  mask-image: repeating-linear-gradient(90deg, black 0 7px, transparent 7px 10px);
}
${sliderThumb(`
  border-radius: 0;
  background: var(--primary);
`)}
${scope} .ui-chart rect { rx: 0; }
${scope} .ui-table tr { border-bottom-style: dashed; }
`,
}
