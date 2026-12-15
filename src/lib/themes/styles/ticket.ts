import type { StyleDefinition } from "../tokens.ts"

export const Ticket: StyleDefinition = {
  keywords: "paper stub print cinema events travel rewards",
  defaults: {
    base: "Paper",
    primary: "Neutral",
    font: "Geist Mono",
    radius: "Small",
    mode: "Light",
  },
  tokens: {
    cardShadow: "0 6px 12px #29132324",
    buttonShadow: "2px 2px var(--border)",
    progressHeight: "0.75rem",
    cardRadiusScale: 1.2,
    cardSpace: "1.125rem",
  },
  rules: ({ scope, title, field, button, surfaceControls, sliderThumb }) => `
${scope} {
  --background: light-dark(#ffe1ce, #241829);
  --foreground: light-dark(#301d36, #ffe9db);
  --card: color-mix(in srgb, var(--secondary) 8%, light-dark(#ffa076, #482433));
  --stub: light-dark(#ffb890, #61364a);
  --muted: var(--stub);
  --muted-foreground: color-mix(in srgb, var(--foreground) 83%, var(--card));
  --border: color-mix(in srgb, var(--foreground) 30%, var(--card));
  --input: color-mix(in srgb, var(--foreground) 65%, var(--card));
  --ring: var(--foreground);
  background-image: repeating-linear-gradient(125deg, #581f500a 0 11px, transparent 11px 22px);
  font-variant-numeric: tabular-nums;
}
${surfaceControls}
${scope} .ui-card {
  mask-image: radial-gradient(circle at 0 58%, transparent 7px, black 7.5px),
    radial-gradient(circle at 100% 58%, transparent 7px, black 7.5px);
  mask-composite: intersect;
}
${title} {
  font-size: 1.2rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  text-transform: uppercase;
}
${scope} .ui-card > footer, ${scope} .ui-table tr, ${scope} .ui-separator {
  border-top: 2px dashed var(--input);
}
${scope} .ui-card > footer { background-color: var(--stub); }
${field} { background-color: var(--stub); border-style: dashed; }
${button} { border-radius: min(var(--radius), 4px); }
${scope} .ui-badge[data-variant="default"] {
  background: transparent;
  color: var(--foreground);
  border: 2px solid currentColor;
  border-radius: min(var(--radius), 4px);
  transform: rotate(-6deg);
}
${scope} .ui-progress {
  background: var(--border);
  border-radius: 0;
  mask-image: repeating-linear-gradient(90deg, black 0 calc(10% - 3px), transparent calc(10% - 3px) 10%);
}
${scope} .ui-switch, ${scope} .ui-switch::before { border-radius: min(var(--radius), 3px); }
${scope} .ui-switch:checked::before { background: var(--card); }
${sliderThumb(`border-radius: 2px; border: 2px solid var(--foreground); background: var(--stub);`)}
${scope} .ui-chart rect { rx: 0; }
`,
}
