import type { StyleDefinition } from "../tokens.ts"

export const Risograph: StyleDefinition = {
  defaults: {
    base: "Paper",
    primary: "#ff514b",
    font: "Inter",
    radius: "None",
    mode: "Light",
  },
  keywords: "print two ink poster",
  tokens: {
    panelBorder: "2px solid var(--foreground)",
    cardShadow: "7px 5px var(--primary)",
    buttonShadow: "3px 3px var(--foreground)",
    progressHeight: "0.75rem",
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
  --foreground: light-dark(#24389f, #a4baff);
  --card: color-mix(in srgb, var(--secondary) 15%, light-dark(#fff4d8, #151635));
  --background: color-mix(in srgb, var(--primary) 42%, light-dark(#fff9f6, #141128));
  --muted: color-mix(in srgb, var(--primary) 10%, var(--card));
  --muted-foreground: color-mix(in srgb, var(--foreground) 83%, var(--card));
  --ink-dots: radial-gradient(color-mix(in srgb, var(--foreground) 32%, transparent) 1px, transparent 1.25px);
  background-image: var(--ink-dots);
  background-size: 5px 5px;
}
${outlinedControls}
${title} {
  font-size: 1.375rem;
  font-weight: 850;
  line-height: 1.15;
  letter-spacing: -0.055em;
  text-shadow: 2px 1px var(--primary);
}
${button}:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow: none;
}
${scope} :is(.ui-badge, .ui-switch, .ui-progress) {
  border-radius: min(var(--radius), 8px);
}
${scope} .ui-switch::before { border-radius: min(var(--radius), 8px); }
${scope} .ui-progress {
  background: color-mix(in srgb, var(--foreground) 14%, var(--card));
  box-shadow: 3px 3px var(--foreground);
}
${progressFill(`
  background-image: var(--ink-dots);
  background-size: 4px 4px;
`)}
${sliderThumb(`
  border: 2px solid var(--foreground);
  background: var(--card);
  box-shadow: 2px 2px var(--primary);
`)}
${scope} .ui-chart rect { stroke: var(--foreground); stroke-width: 1.5; rx: 0; }
${scope} .ui-table tr { border-bottom: 2px dotted var(--border); }
`,
}
