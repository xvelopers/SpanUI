import type { StyleDefinition } from "../tokens.ts"

export const Woodland: StyleDefinition = {
  keywords: "game wood nature forest cozy farming carved",
  defaults: {
    base: "Stone",
    primary: "#a7d34e",
    font: "Fraunces",
    radius: "Medium",
    mode: "Light",
  },
  tokens: {
    panelBorder: "3px solid var(--bark)",
    cardShadow:
      "inset 0 3px #fff3b366, inset 0 -4px #a3542159, inset 0 0 6px #9f592598, 0 5px #582e17, 0 12px 12px #243a3257",
    buttonShadow: "inset 0 2px #ffffff77, 0 3px var(--bark)",
    progressHeight: "0.875rem",
    buttonHeight: "2.25rem",
    cardRadiusScale: 2,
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
  --foreground: light-dark(#522d15, #fff4cf);
  --card: color-mix(in srgb, var(--secondary) 8%, light-dark(#ffc36f, #54321c));
  --background: light-dark(#b6d477, #173428);
  --bark: light-dark(#7d431c, #311d10);
  --muted: light-dark(#ffd598, #392211);
  --muted-foreground: light-dark(#673b1a, #f1d8ae);
  --border: light-dark(#bd7939, #966743);
  --input: light-dark(#965622, #c59c6a);
  --ring: light-dark(#2a481d, #f9ee89);
  --brass: radial-gradient(circle at 42% 36%, #fff5b0 0 8%, #ecb044 22%, #96501c 54%, #5f3418 66%, transparent 71%);
  --leaf: linear-gradient(#ffffff29, transparent 40%, #24550b38);
  background-image: radial-gradient(ellipse at 42% 5%, #f8f6ac40, #99c86217 51%, #22593946);
}
${surfaceControls}
${scope} .ui-card {
  background-image: var(--brass), var(--brass), var(--brass), var(--brass),
    repeating-radial-gradient(ellipse 165px 14px at 22% 62%, transparent 0 30%, #a3561d1c 32% 38%, transparent 49% 64%),
    linear-gradient(115deg, #ffdb8d26, #d4822214);
  background-size: 9px 9px, 9px 9px, 9px 9px, 9px 9px, auto, cover;
  background-position: top 6px left 6px, top 6px right 6px, bottom 6px left 6px, bottom 6px right 6px, center, center;
  background-repeat: no-repeat;
}
${title} { font-size: 1.3125rem; font-weight: 820; text-shadow: 0 1px light-dark(#ffedaa, #3c1a08); }
${button}, ${selectedTab} { background-image: var(--leaf); border: 2px solid var(--bark); }
${button}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: inset 0 2px #0002, 0 1px var(--bark);
}
${field} { background-color: var(--muted); box-shadow: inset 0 2px 3px #67371338; }
${scope} .ui-badge[data-variant="default"] {
  color: #ffebaf;
  background: #713d1e;
  border-radius: min(var(--radius), 7px);
  box-shadow: 0 1px #ffecab77, inset 0 2px #4c280e;
}
${scope} .ui-switch, ${scope} .ui-progress {
  border: 1px solid var(--bark);
  box-shadow: inset 0 2px 3px #49250d8a, 0 1px #fff2c768;
}
${scope} .ui-switch::before {
  background: linear-gradient(#ffed9a, #e7a847);
  box-shadow: inset 0 1px #ffeeca, 0 1px 2px #5f2608;
}
${scope} .ui-progress { padding: 1px; background: var(--bark); }
${progressFill(`background-image: var(--leaf); border-radius: inherit; box-shadow: inset 0 2px #fff7;`)}
${sliderThumb(`background: linear-gradient(#ffed9a, #e7a847); border: 2px solid var(--bark);`)}
${scope} .ui-chart rect { stroke: var(--bark); stroke-width: 1.5; }
`,
}
