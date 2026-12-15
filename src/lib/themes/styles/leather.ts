import type { StyleDefinition } from "../tokens.ts"

export const Leather: StyleDefinition = {
  keywords: "wallet luxury premium stitched tactile finance gold",
  defaults: {
    base: "Stone",
    primary: "Gold",
    font: "Fraunces",
    radius: "Medium",
    mode: "Dark",
  },
  tokens: {
    panelBorder: "1px solid var(--welt)",
    cardShadow:
      "inset 0 2px 1px #ffd3ac66, inset 0 -2px 2px #160c0944, 0 3px var(--welt), 0 10px 18px #3a170c55",
    buttonShadow:
      "inset 0 1px #fffac288, inset 0 -1px #9f622966, 0 2px 3px #140b0499",
    progressHeight: "0.625rem",
    cardSpace: "1.375rem",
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
  --background: light-dark(#ead5b6, #271d19);
  --card: color-mix(in srgb, var(--secondary) 10%, light-dark(#ffe4ba, #412519));
  --foreground: light-dark(#492917, #fff4e1);
  --muted: light-dark(#f1cda0, #291a14);
  --muted-foreground: light-dark(#704323, #e1c4aa);
  --border: light-dark(#bd885a, #936347);
  --input: light-dark(#8a582b, #b78560);
  --welt: light-dark(#9e693d, #21150f);
  --thread: light-dark(#975f2d, #c89362);
  --ring: light-dark(#67310a, #ffdf97);
  --metal: linear-gradient(130deg, #98500645, #fff7c334, #a0520352);
  background-image: radial-gradient(ellipse at 12% 0%, #ffc5762b, transparent 75%);
}
${surfaceControls}
${scope} .ui-card {
  outline: 1px dashed var(--thread);
  outline-offset: -7px;
  background-image: radial-gradient(#fde1b612 0.6px, transparent 1px),
    radial-gradient(#2c120e0f 0.6px, transparent 1px),
    linear-gradient(150deg, #f5b27d15, transparent 60%, #18090424);
  background-size: 3px 4px, 5px 3px, cover;
}
${title} { font-size: 1.3125rem; font-weight: 520; color: light-dark(#52270a, #ffe4b2); }
${button}, ${selectedTab} {
  background-image: var(--metal);
  border-radius: min(var(--radius), 8px);
  border-color: var(--welt);
}
${scope} .ui-badge[data-variant="default"] {
  color: light-dark(#693710, #f6cb90);
  border: 1px solid var(--thread);
  background: transparent;
  border-radius: min(var(--radius), 4px);
  letter-spacing: 0.12em;
}
${field}, ${scope} .ui-progress, ${scope} .ui-switch {
  background-color: var(--muted);
  box-shadow: 0 1px 1px #ffe3b355, inset 0 2px 3px #160b0655;
}
${progressFill(`background-image: var(--metal); border-radius: inherit; box-shadow: inset 0 1px #fffac288;`)}
${scope} .ui-switch:checked { background: #20594e; }
${scope} .ui-switch::before { background: var(--metal), #f7d29a; box-shadow: var(--button-shadow); }
${sliderThumb(`background: var(--metal), #f7d29a; box-shadow: var(--button-shadow); border: 1px solid var(--welt);`)}
${scope} .ui-table tr { border-bottom: 1px dashed var(--thread); }
`,
}
