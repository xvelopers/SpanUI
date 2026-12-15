import { hardEdges, type StyleDefinition } from "../tokens.ts"

export const Sketch: StyleDefinition = {
  defaults: {
    base: "Paper",
    primary: "Ink",
    font: "Playpen Sans",
    radius: "Small",
    mode: "Light",
  },
  tokens: {
    ...hardEdges,
    cardShadow: "2px 3px 0 -1px var(--card), 3px 4px 0 var(--foreground)",
    progressHeight: "0.8125rem",
  },
  rules: ({
    scope,
    panel,
    title,
    field,
    button,
    selectedTab,
    progressFill,
  }) => `
${scope} {
  --background: color-mix(in srgb, var(--muted) 55%, var(--card));
  --input: var(--foreground);
  --border: color-mix(in srgb, var(--foreground) 70%, var(--card));
  --ink-edge: min(var(--radius), 12px);
  --ink-curve: calc(var(--ink-edge) * 2.8);
  background-image: radial-gradient(color-mix(in srgb, var(--foreground) 19%, transparent) 0.85px, transparent 1px);
  background-size: 16px 16px;
}
${field}, ${button}, ${scope} .ui-badge { border: var(--panel-border); }
${panel}, ${field}, ${button}, ${scope} .ui-badge {
  border-radius: var(--ink-curve) var(--ink-edge) var(--ink-curve) var(--ink-edge) /
    var(--ink-edge) var(--ink-curve) var(--ink-edge) var(--ink-curve);
}
${title} {
  justify-self: start;
  width: fit-content;
  font-size: 1.125rem;
  letter-spacing: -0.035em;
  font-weight: 650;
  background: linear-gradient(178deg, transparent 62%, light-dark(#ffe889, #876209) 63% 90%, transparent 91%);
}
${field}:focus-visible {
  border-color: var(--primary);
}
${scope} .ui-textarea {
  background-image: repeating-linear-gradient(transparent 0 calc(1.25rem - 1px), var(--muted) calc(1.25rem - 1px) 1.25rem);
  background-position: 0 0.5rem;
}
${selectedTab} {
  text-decoration: underline wavy var(--primary);
  text-underline-offset: 3px;
}
${scope} .ui-progress {
  border: 1.5px solid var(--foreground);
  border-radius: 9px 5px 7px 4px / 4px 9px 5px 7px;
  background: var(--card);
}
${progressFill(`
  background-image: repeating-linear-gradient(-60deg, transparent 0 3px, var(--card) 3px 4px);
`)}
${scope} .ui-chart rect { stroke: var(--foreground); stroke-width: 1.6; }
`,
}
