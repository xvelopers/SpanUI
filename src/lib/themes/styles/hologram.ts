import type { StyleDefinition } from "../tokens.ts"

export const Hologram: StyleDefinition = {
  keywords: "game hud sci-fi scifi futuristic holographic neon space",
  defaults: {
    base: "Slate",
    primary: "#52e4ff",
    font: "Exo 2",
    radius: "None",
    mode: "Dark",
  },
  tokens: {
    panelBorder: "1px solid var(--beam)",
    cardShadow: "inset 0 0 22px #00d9ff0e, 0 0 14px #00d9ff15",
    progressHeight: "0.875rem",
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
  --background: light-dark(#ddf2ff, #071328);
  --card: color-mix(in srgb, var(--secondary) 15%, light-dark(#f5fcff, #09192f));
  --foreground: light-dark(#0c314d, #ccfaff);
  --muted: light-dark(#dceef8, #122e49);
  --muted-foreground: light-dark(#235272, #a5cee7);
  --beam: color-mix(in srgb, var(--primary) 75%, light-dark(#00143c, white));
  --border: color-mix(in srgb, var(--beam) 42%, var(--card));
  --input: light-dark(#4380a0, #3b809d);
  --ring: light-dark(#074b75, #ffe091);
  --signal: light-dark(#814a0b, #ffce70);
  --cut: polygon(0 8px, 8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%);
  background-image: linear-gradient(#39cfff16 1px, transparent 1px), linear-gradient(90deg, #39cfff16 1px, transparent 1px),
    radial-gradient(ellipse at 0% 40%, #088eae35, transparent 58%), radial-gradient(ellipse at 92% 111%, #563db866, transparent 55%);
  background-size: 23px 23px, 23px 23px, auto, auto;
  font-variant-numeric: tabular-nums;
}
${surfaceControls}
${scope} .ui-card {
  clip-path: polygon(0 19px, 19px 0, 100% 0, 100% calc(100% - 19px), calc(100% - 19px) 100%, 0 100%);
  background-image: linear-gradient(135deg, var(--beam) 14px, transparent 14.5px),
    linear-gradient(-45deg, var(--beam) 14px, transparent 14.5px),
    repeating-linear-gradient(#3573960a 0 2px, transparent 2px 4px),
    linear-gradient(135deg, #35739624, transparent 60%, #5738cb2e);
}
${title} {
  font-size: 1.25rem;
  font-weight: 900;
  font-style: italic;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  text-shadow: 0 0 11px #00d9ff59;
}
${scope} .ui-badge[data-variant="default"] {
  border: 1px solid currentColor;
  border-radius: var(--radius);
  color: var(--signal);
  background: #ffbf4015;
}
${field} { background-color: var(--muted); border-inline-start: 2px solid var(--beam); }
${button}, ${selectedTab} { text-transform: uppercase; letter-spacing: 0.03em; font-weight: 800; }
${scope} .ui-button[data-variant="default"]:not(:focus-visible), ${selectedTab}:not(:focus-visible) {
  clip-path: var(--cut);
  background-image: linear-gradient(150deg, #fff4, transparent);
}
${scope} .ui-progress {
  border-radius: var(--radius);
  background: var(--border);
  mask-image: repeating-linear-gradient(108deg, black 0 7px, transparent 7px 10px);
}
${progressFill(`background-image: linear-gradient(90deg, #1d8cffb3, transparent);`)}
${scope} .ui-switch { transform: skew(-14deg); margin-inline: 3px; border: 1px solid var(--beam); }
${scope} .ui-switch, ${scope} .ui-switch::before { border-radius: min(var(--radius), 3px); }
${scope} .ui-switch:checked { background: var(--muted); }
${scope} .ui-switch:checked::before { background: var(--beam); box-shadow: 0 0 9px var(--beam); }
${sliderThumb(`background: var(--beam); box-shadow: 0 0 7px var(--beam); border-radius: 0; transform: skew(-14deg);`)}
${scope} .ui-chart rect { stroke: var(--input); rx: 0; }
`,
}
