import type { StyleDefinition } from "../tokens.ts"

export const Origami: StyleDefinition = {
  keywords: "paper fold folded craft creative education",
  defaults: {
    base: "Paper",
    primary: "#cc412b",
    font: "Fraunces",
    radius: "None",
    mode: "Light",
  },
  tokens: {
    cardShadow: "-3px 4px var(--fold), 0 8px 12px #163c362b",
    buttonShadow: "2px 3px var(--fold)",
    progressHeight: "0.625rem",
  },
  rules: ({
    scope,
    title,
    button,
    field,
    selectedTab,
    surfaceControls,
    progressFill,
    sliderThumb,
  }) => `
${scope} {
  --foreground: light-dark(#243e45, #fffbea);
  --card: color-mix(in srgb, var(--secondary) 12%, light-dark(#fffdf0, #213539));
  --background: light-dark(#d5f0e7, #132326);
  --fold: light-dark(#e2d9bf, #42595a);
  --paper-ink: light-dark(#246c61, #86dfcc);
  --ring: var(--paper-ink);
  --muted: color-mix(in srgb, var(--fold) 55%, var(--card));
  --muted-foreground: color-mix(in srgb, var(--foreground) 81%, var(--card));
  --input: color-mix(in srgb, var(--foreground) 43%, var(--card));
  background-image: linear-gradient(43deg, #38837330 17%, transparent 17.2%),
    linear-gradient(-47deg, #38837324 23%, transparent 23.2%),
    linear-gradient(154deg, transparent 37%, #38837315 37.2% 74%, #38837328 74.2%);
}
${surfaceControls}
${scope} .ui-card {
  background-image: linear-gradient(225deg, var(--background) 15px, var(--fold) 15.5px 30px, transparent 30.5px);
  background-position: top right;
  background-size: 22px 22px;
  background-repeat: no-repeat;
}
${title} { font-size: 1.375rem; font-weight: 720; letter-spacing: -0.035em; }
${scope} .ui-badge[data-variant="default"] {
  height: auto;
  padding-block: 4px 9px;
  border-radius: 0;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 5px), 0 100%);
}
${scope} .ui-card > header [data-slot="card-action"] > .ui-badge[data-variant="default"] {
  margin-block-start: calc(-1 * var(--space));
  margin-inline-end: 0.6rem;
  padding-top: var(--space);
}
${button}, ${selectedTab} {
  background-image: linear-gradient(45deg, #0003 7px, transparent 7.5px);
}
${field} { background-color: var(--card); border-bottom: 2px solid var(--paper-ink); }
${scope} :is(.ui-progress, .ui-switch), ${scope} .ui-switch::before { border-radius: min(var(--radius), 5px); }
${scope} .ui-progress { background: var(--fold); }
${scope} .ui-switch:checked { background: var(--paper-ink); }
${scope} .ui-switch::before {
  background: linear-gradient(135deg, var(--card) 50%, var(--fold) 51%);
  box-shadow: 0 1px 3px #0004;
}
${progressFill(`
  background: repeating-linear-gradient(130deg, transparent 0 14px, #ffffff30 14px 28px), var(--paper-ink);
  clip-path: polygon(0 0, 100% 0, max(0px, 100% - 8px) 100%, 0 100%);
`)}
${sliderThumb(`background: var(--paper-ink); border-radius: 0; transform: rotate(45deg);`)}
`,
}
