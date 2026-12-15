import type { StyleDefinition } from "../tokens.ts"

export const Adventure: StyleDefinition = {
  keywords: "game casual campaign",
  defaults: {
    base: "Stone",
    primary: "Lime",
    font: "Fredoka",
    radius: "Large",
    mode: "Light",
  },
  tokens: {
    panelBorder: "2px solid #793910",
    cardShadow:
      "inset 0 0 0 3px #ffd363, inset 0 0 0 5px #b75f1a, 0 4px #763711, 0 7px 0 #44200930",
    buttonHeight: "2.5rem",
    buttonShadow: "inset 0 2px #ffffff90, inset 0 -3px #0002, 0 3px #70320b",
    progressHeight: "1rem",
  },
  rules: ({
    scope,
    title,
    button,
    field,
    selectedTab,
    progressFill,
    sliderThumb,
  }) => `
${scope} {
  --background: light-dark(#acf0ff, #0d2438);
  --card: light-dark(#fff4d6, color-mix(in srgb, var(--secondary) 60%, #452311));
  --foreground: light-dark(#522b0c, #fff4cf);
  --muted-foreground: light-dark(#754825, #e4c69e);
  --muted: light-dark(#f9dfab, #513726);
  --border: light-dark(#dcac6a, #a97a40);
  --input: light-dark(#ad7136, #bc9258);
  --ring: light-dark(#91401f, #fff2a1);
  --gloss: linear-gradient(#ffffff60, #ffffff1a 46%, #0000000e 48%, transparent);
  background-image: radial-gradient(ellipse at 50% 0, #ffffff38, transparent 70%),
    linear-gradient(170deg, transparent 55%, #3dc18530 55%, #62bf472b 80%);
  font-weight: 500;
}
${scope} .ui-card > header:first-child {
  --header-radius: max(0px, min(calc(var(--radius) * 1.55), 2rem) - 5px);
  margin: calc(5px - var(--space)) 5px 0;
  padding-inline: calc(var(--space) - 5px);
  border-radius: var(--header-radius) var(--header-radius) 0 0;
  padding-block: 0.8rem;
  background: linear-gradient(#c5631a, #974407 49%, #863309 51%, #ab500f);
  box-shadow: inset 0 2px #ffdb7b, 0 3px #f4ac32;
  color: #fff;
}
${scope} .ui-card > header:first-child > p { color: #fff2c8; }
${title} {
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0;
  paint-order: stroke fill;
  -webkit-text-stroke: 0.09em #5a2409;
  color: #fff;
  text-shadow: 0 0.11em #5a2409;
}
${button}, ${scope} .ui-badge:is([data-variant="default"], [data-variant="secondary"]), ${selectedTab} {
  border: 2px solid #793910;
  background-image: var(--gloss);
  font-weight: 700;
}
${scope} .ui-button[data-variant="default"]:hover { background-color: var(--primary); }
${button}:hover:not(:disabled) { filter: brightness(1.06); }
${button}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: inset 0 2px 3px #0003, 0 1px #793910;
}
${scope} .ui-button[data-variant="outline"] {
  background-color: var(--card);
}
${scope} .ui-button[data-variant="link"] {
  color: var(--foreground);
  text-decoration: underline;
}
${selectedTab} {
  background-color: var(--primary);
  color: var(--primary-foreground);
}
${field} {
  background-color: color-mix(in srgb, var(--card), white 9%);
  box-shadow: inset 0 2px #54250020;
}
${scope} .ui-switch, ${scope} .ui-progress {
  border: 1px solid #63320e;
  box-shadow: 0 0 0 2px #f5bb48;
}
${scope} .ui-switch::before {
  background: radial-gradient(circle at 35% 20%, #fff8cc, #ffa51a 70%);
  box-shadow: inset 0 0 0 1px #773609;
}
${scope} .ui-progress { background: #593010; }
${progressFill(`
  background-image: var(--gloss);
  border-radius: inherit;
`)}
${scope} .ui-slider { background-size: 100% 8px; }
${sliderThumb(`
  background: #ffce44;
  border: 2px solid #833d10;
  box-shadow: 0 1px #833d10;
  width: 1rem;
  height: 1rem;
`)}
${scope} .ui-chart rect { stroke: #713509; stroke-width: 1.5; }
${scope} :is(.ui-button, .ui-input, .ui-textarea, .ui-select, .ui-switch, .ui-checkbox):focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 3px;
}
`,
}
