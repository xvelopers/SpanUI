import type { StyleDefinition } from "../tokens.ts"

export const Fantasy: StyleDefinition = {
  keywords: "game rpg equipment",
  defaults: {
    base: "Slate",
    primary: "Gold",
    font: "Cinzel",
    radius: "None",
    mode: "Dark",
  },
  tokens: {
    panelBorder: "1px solid var(--filigree)",
    cardShadow:
      "inset 0 0 0 4px var(--card), inset 0 0 0 5px var(--border), inset 0 0 30px #b58b4826, 0 6px 20px #0003",
    buttonHeight: "2.5rem",
    progressHeight: "0.625rem",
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
  --background: light-dark(#ebe4d2, #041119);
  --card: color-mix(in srgb, var(--secondary) 34%, light-dark(#fffbe9, #04181a));
  --foreground: light-dark(#332919, #fff4d8);
  --muted-foreground: light-dark(#614f34, #d0c3ab);
  --filigree: light-dark(#896537, #c59f61);
  --border: color-mix(in srgb, var(--filigree) 55%, var(--card));
  --input: var(--filigree);
  --rune: light-dark(#086663, #80ece6);
  --ring: var(--rune);
  background-image: radial-gradient(ellipse at 50% 20%, #5db0a829, transparent 70%);
  font-variant-numeric: lining-nums;
  font-weight: 500;
}
${scope} .ui-card {
  background-image: radial-gradient(ellipse at top, #c89d4819, transparent 62%);
}
${scope} .ui-card > header {
  padding-bottom: 0.875rem;
  background:
    conic-gradient(from 45deg at center, var(--filigree) 0 100%) center bottom 2px / 6px 6px no-repeat,
    linear-gradient(90deg, transparent 6%, var(--filigree) 48%, transparent 48% 52%, var(--filigree) 52%, transparent 94%) center bottom 4px / 100% 1px no-repeat;
}
${title} {
  color: light-dark(#764723, #f8d69c);
  font-size: 1.125rem;
  letter-spacing: 0.025em;
  font-weight: 650;
}
${field} {
  background-color: var(--background);
  box-shadow: inset 0 1px 5px #0003;
}
${button}, ${scope} .ui-badge, ${selectedTab} {
  font-weight: 700;
  letter-spacing: 0.04em;
  font-size: 0.75rem;
  border: 1px solid var(--filigree);
  border-radius: var(--radius);
}
${button} {
  background-image: linear-gradient(105deg, #fff2, transparent 45%, #ffe09829);
}
${button}:not(:focus-visible) {
  box-shadow: inset 0 0 0 2px var(--card), inset 0 0 0 3px var(--filigree);
}
${button}:hover:not(:disabled) {
  box-shadow: inset 0 0 0 2px var(--card), 0 0 10px #dca34166;
}
${scope} .ui-button[data-variant="default"]:hover { background-color: var(--primary); }
${scope} .ui-switch, ${scope} .ui-progress {
  border-radius: var(--radius);
  background-color: var(--background);
  border: 1px solid var(--filigree);
}
${scope} .ui-switch:checked { background-color: var(--primary); }
${scope} .ui-switch::before {
  border-radius: 0;
  background: var(--filigree);
  clip-path: polygon(50% 7%, 93% 50%, 50% 93%, 7% 50%);
}
${scope} .ui-switch:checked::before { background: var(--primary-foreground); }
${progressFill(`
  background-image: linear-gradient(#fff6, transparent 50%, #0003);
`)}
${sliderThumb(`
  border-radius: 0;
  transform: rotate(45deg);
  border: 2px solid var(--filigree);
  background: var(--rune);
`)}
${scope} .ui-chart rect { rx: 0; stroke: var(--filigree); }
${scope} :is(.ui-button, .ui-input, .ui-textarea, .ui-select, .ui-switch):focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 3px;
}
`,
}
