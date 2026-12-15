import type { StyleDefinition } from "../tokens.ts"

export const Gummy: StyleDefinition = {
  keywords: "game jelly candy sweet playful kids puzzle casual",
  defaults: {
    base: "Paper",
    primary: "Pink",
    font: "Fredoka",
    radius: "Large",
    mode: "Light",
  },
  tokens: {
    panelBorder: "3px solid var(--sugar)",
    cardShadow:
      "inset 0 -5px 6px #eb609a30, 0 0 0 2px var(--rim), 0 6px 0 2px var(--candy), 0 13px 15px #ae316440",
    buttonShadow:
      "inset 0 2px 3px #fff9, inset 0 -3px 1px #7f064a40, 0 3px var(--rim)",
    buttonHeight: "2.375rem",
    pillButtons: true,
    cardRadiusScale: 2,
    progressHeight: "1.0625rem",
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
  --background: light-dark(#ffbbd3, #392036);
  --card: color-mix(in srgb, var(--secondary) 10%, light-dark(#fff6f9, #492139));
  --foreground: light-dark(#8a2051, #ffebf5);
  --muted: light-dark(#ffe0ed, #351e33);
  --muted-foreground: light-dark(#93225c, #f8bcd7);
  --sugar: light-dark(#fffcf8, #743653);
  --rim: light-dark(#f987b4, #ae436f);
  --candy: light-dark(#cf2569, #f48aba);
  --border: var(--rim);
  --input: var(--candy);
  --ring: light-dark(#6f1743, #ffe691);
  --jelly: linear-gradient(#ffffff45, transparent 48%, #9a125512);
  background-image: radial-gradient(circle at 50% 35%, #ffe5f036, transparent 75%),
    repeating-linear-gradient(-40deg, #ed388d12 0 22px, transparent 22px 44px);
  font-weight: 500;
}
${surfaceControls}
${title} { font-size: 1.375rem; font-weight: 700; color: var(--candy); letter-spacing: -0.02em; }
${button}, ${selectedTab} { background-image: var(--jelly); }
@media (prefers-reduced-motion: no-preference) {
  ${button}, ${scope} .ui-switch::before { transition: transform 0.32s cubic-bezier(0.36, 1.96, 0.6, 1); }
  ${button}:active:not(:disabled) { transform: scale(1.035, 0.88); }
}
${scope} .ui-badge[data-variant="default"] {
  background: linear-gradient(#ffc668, #ff933a);
  box-shadow: inset 0 -2px #f26523, 0 2px #fa6f983d;
  color: #652606;
  transform: rotate(5deg);
}
${field} { background-color: var(--sugar); box-shadow: inset 0 2px 4px #b51a6733; }
${scope} .ui-progress {
  background: var(--muted);
  box-shadow: inset 0 2px 3px #c4649588;
  padding: 2px;
}
${progressFill(`
  background: repeating-linear-gradient(-48deg, transparent 0 10px, #ffffff5c 10px 16px), linear-gradient(#59e4dc, #00a6af);
  box-shadow: inset 0 2px #affaf0, inset 0 -2px #059ca7;
  border-radius: inherit;
`)}
${scope} .ui-switch { box-shadow: inset 0 2px 3px #ba155d70, 0 2px #ffd0e144; }
${scope} .ui-switch::before {
  background: white;
  box-shadow: inset 0 -3px 1px #ffd3e3, 0 2px 2px #ad145748;
}
${sliderThumb(`background: var(--jelly), var(--primary); box-shadow: var(--button-shadow); border: 1px solid var(--rim);`)}
${scope} .ui-chart rect { rx: 7px; }
`,
}
