import type { StyleDefinition } from "../tokens.ts"

export const Aqua: StyleDefinition = {
  keywords: "retro gel glossy water desktop y2k glass",
  defaults: {
    base: "Slate",
    primary: "#59c3ff",
    font: "Inter",
    radius: "Large",
    mode: "Light",
  },
  tokens: {
    panelBorder: "1px solid var(--rim)",
    cardShadow:
      "inset 0 1px 3px 2px #ffffff61, 0 1px 1px #224683, 0 9px 22px #0e4c9955",
    buttonShadow: "var(--gel-shadow)",
    pillButtons: true,
    progressHeight: "0.875rem",
    cardRadiusScale: 1.25,
  },
  rules: ({
    scope,
    panel,
    title,
    button,
    field,
    selectedTab,
    surfaceControls,
    progressFill,
    sliderThumb,
  }) => `
${scope} {
  --background: light-dark(#97d7ff, #0d2549);
  --card: color-mix(in srgb, var(--secondary) 20%, light-dark(#f2f8ff, #182f4b));
  --foreground: light-dark(#153559, #f7fbff);
  --muted-foreground: light-dark(#385677, #b9d1ef);
  --rim: light-dark(#5285b7, #5686b8);
  --input: var(--rim);
  --ring: light-dark(#003977, #b6ecff);
  --gel: linear-gradient(#ffffff9c, #ffffff16 43%, #006bca55 48%, transparent 76%, #afffff7a);
  --gel-shadow: inset 0 2px 2px #fff9, inset 0 -1px 2px #0071c6, 0 2px 3px #2758984d;
  background-image: radial-gradient(ellipse 130% 85% at 108% -12%, transparent 78%, #fff5 78.4%, transparent 87%),
    radial-gradient(ellipse 140% 68% at 5% 110%, transparent 65%, #e3fbff5c 65.5%, transparent 80%),
    linear-gradient(150deg, transparent, #316ad1a8);
}
${surfaceControls}
${panel} {
  background-image: repeating-linear-gradient(transparent 0 2px, #a3b6d027 2px 3px),
    linear-gradient(#ffffff19, #66a4ec0d);
}
${title} { font-size: 1.1875rem; font-weight: 700; letter-spacing: -0.035em; }
${button}, ${selectedTab}, ${scope} .ui-switch:checked, ${scope} .ui-badge[data-variant="default"] {
  background-image: var(--gel);
  border-color: var(--rim);
  box-shadow: var(--gel-shadow);
}
${button}:active:not(:disabled) {
  background-image: linear-gradient(#00275242, #fff4);
  box-shadow: inset 0 2px 5px #00275266;
}
${field}, ${scope} .ui-progress {
  background-color: var(--card);
  box-shadow: inset 0 2px 4px #19447755, 0 1px #ffffffaa;
}
${scope} .ui-progress { background-image: linear-gradient(#5081ae44, transparent); }
${progressFill(`
  background-image: var(--gel);
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px #0062b9, inset 0 2px 2px #fff9;
`)}
${scope} .ui-switch::before {
  background: radial-gradient(circle at 45% 28%, white 30%, #bbd0ed 72%);
  box-shadow: 0 1px 3px #004881;
}
${sliderThumb(`background: var(--gel), var(--primary); border: 1px solid var(--rim); box-shadow: var(--gel-shadow);`)}
`,
}
