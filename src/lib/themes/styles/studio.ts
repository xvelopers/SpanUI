import type { StyleDefinition } from "../tokens.ts"

export const Studio: StyleDefinition = {
  keywords: "audio mixer music hardware skeuomorphic tactile meter",
  defaults: {
    base: "Zinc",
    primary: "Orange",
    font: "Geist Mono",
    radius: "Small",
    mode: "Dark",
  },
  tokens: {
    panelBorder: "1px solid var(--chassis)",
    cardShadow:
      "inset 0 2px 1px #ffffff42, inset 0 -3px 2px #0003, 0 3px var(--chassis), 0 10px 15px #0004",
    buttonShadow:
      "inset 0 1px #fff8, 0 3px color-mix(in srgb, var(--primary) 55%, #171719), 0 4px 3px 2px #0e10147a",
    progressHeight: "0.875rem",
    cardRadiusScale: 2.3,
  },
  rules: ({
    scope,
    title,
    field,
    button,
    selectedTab,
    surfaceControls,
    progressFill,
    sliderThumb,
  }) => `
${scope} {
  --background: light-dark(#c5c6c9, #303235);
  --foreground: light-dark(#212429, #f8f6f1);
  --card: color-mix(in srgb, var(--secondary) 23%, light-dark(#e7e8eb, #33363a));
  --muted: light-dark(#c8cbd0, #26282b);
  --muted-foreground: light-dark(#42464d, #c8c9cd);
  --chassis: light-dark(#787b82, #17191d);
  --input: light-dark(#81858d, #6e7075);
  --ring: light-dark(#823200, #ffd8a9);
  --stud: radial-gradient(circle, #111 1px, #222 2px, #ffffff47 3px, transparent 3.5px);
  background-image: radial-gradient(ellipse at 50% 10%, #ffffff38, transparent 75%),
    repeating-linear-gradient(90deg, #0002 0 2px, transparent 2px 4px);
  font-variant-numeric: tabular-nums;
}
${surfaceControls}
${scope} .ui-card {
  background-image: var(--stud), var(--stud), var(--stud), var(--stud), linear-gradient(160deg, #fff2, #0000000a);
  background-size: 9px 9px, 9px 9px, 9px 9px, 9px 9px, cover;
  background-position: top 6px left 6px, top 6px right 6px, bottom 6px left 6px, bottom 6px right 6px, center;
  background-repeat: no-repeat;
}
${title} { text-transform: uppercase; font-weight: 800; letter-spacing: 0.04em; }
${field}, ${scope} .ui-switch {
  background-color: var(--muted);
  box-shadow: inset 0 2px 4px #0004, 0 1px #fff3;
}
${scope} .ui-badge[data-variant="default"] {
  background: #191b1e;
  color: color-mix(in srgb, var(--primary) 60%, #fff0c1);
  border: 1px solid #111;
  border-radius: min(var(--radius), 4px);
  text-shadow: 0 0 8px currentColor;
  box-shadow: 0 1px #fff4;
}
${button}, ${selectedTab} {
  background-image: linear-gradient(#ffffff24, #0001);
  border-color: var(--chassis);
}
${button}:active:not(:disabled) {
  transform: translateY(3px);
  box-shadow: inset 0 1px 2px #0004, 0 1px 2px #0006;
}
${scope} .ui-progress {
  border-radius: 0;
  background: #37312b;
  mask-image: repeating-linear-gradient(90deg, black 0 calc(5% - 2px), transparent calc(5% - 2px) 5%);
}
${progressFill(`background-image: linear-gradient(#fff3, transparent 50%, #ee600060);`)}
${scope} .ui-switch { border-radius: 3px; border-color: var(--chassis); }
${scope} .ui-switch:checked {
  background: radial-gradient(circle at var(--led, 25%) 50%, var(--primary) 2px, transparent 5px), #191b1e;
}
${scope} .ui-switch:dir(rtl) { --led: 75%; }
${scope} .ui-switch::before {
  background: repeating-linear-gradient(90deg, #606163 0 2px, #38393a 2px 4px);
  border-radius: 2px;
  box-shadow: inset 0 1px #999, 0 1px 2px #000;
}
${sliderThumb(`
  border-radius: 2px;
  width: 0.8125rem;
  height: 1.375rem;
  border: 1px solid var(--chassis);
  background: linear-gradient(90deg, #35363a 40%, var(--primary) 40% 60%, #35363a 60%);
  box-shadow: 0 2px 3px #0005;
`)}
${scope} .ui-chart rect { rx: 1px; }
`,
}
