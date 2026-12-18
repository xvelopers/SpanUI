import type { StyleDefinition } from "../tokens.ts"

export const LiquidGlass: StyleDefinition = {
  keywords: "liquid glass frosted translucent blur water lens clear",
  defaults: {
    base: "Slate",
    primary: "#145ef0",
    font: "Geist",
    radius: "Large",
    mode: "Light",
  },
  tokens: {
    cardRadiusScale: 1.8,
    panelBorder: "1px solid var(--glass-line)",
    cardShadow:
      "var(--glass-edge), 0 16px 38px -12px #10296436, 0 2px 6px #0e275510",
    buttonShadow: "var(--glass-edge), 0 4px 10px #0f2c641f",
    buttonHeight: "2.5rem",
    pillButtons: true,
    progressHeight: "0.625rem",
  },
  rules: ({
    scope,
    panel,
    title,
    button,
    field,
    sliderThumb,
    progressFill,
  }) => {
    const tabs = `${scope} .ui-tabs:not([data-variant="line"])`
    const grip = `
      background: radial-gradient(circle at 34% 20%, white, #f3fbffe0 35%, #ddedff99 70%, white);
      box-shadow: inset 0 0 0 1px #fffd, inset 0 -2px 3px #fff9, 0 2px 5px #0f24484d;
      border: none;`
    return `
${scope} {
  --glass-line: light-dark(#ffffffa6, #ffffff42);
  --glass-edge: inset 0 1px 2px var(--glass-line), inset 0 -2px 4px var(--glass-line),
    inset 0 0 9px light-dark(#e9faff70, #d7edff30), inset 0 3px 7px #12296119;
  --glass-surface: color-mix(in srgb, var(--card) 58%, transparent);
  --glass-field: color-mix(in srgb, var(--card) 46%, transparent);
  --glass-wave: color-mix(in srgb, var(--primary) 75%, light-dark(#6649ff, #0c1745));
  --glass-sky: light-dark(#e5f6ff, #15223a);
  --glass-ice: light-dark(#97edff, #25518c);
  --glass-depth: color-mix(in srgb, var(--glass-wave) 59%, light-dark(#5355ff, #0c123b));
  --glass-settle: 340ms cubic-bezier(.22, 1.45, .35, 1);
  --glass-chart: light-dark(var(--chart-1), color-mix(in srgb, var(--chart-1) 65%, white));
  --muted-foreground: color-mix(in srgb, var(--foreground) 81%, var(--card));
  --muted: color-mix(in srgb, var(--secondary) 60%, transparent);
  --border: color-mix(in srgb, var(--foreground) 17%, transparent);
  --input: var(--border);
  --ring: var(--foreground);
  background-image: var(--glass-wallpaper,
    radial-gradient(ellipse 81% 105% at 38% -49%, transparent 76%, #ffffff54 85%, var(--glass-ice) 85.3%, var(--glass-wave) 94%, var(--glass-depth) 99.7%, transparent 100%),
    radial-gradient(ellipse 91% 110% at 47% -30%, var(--glass-sky) 30%, var(--glass-ice) 82%, var(--glass-wave) 95%, transparent 95.3%),
    radial-gradient(ellipse 93% 80% at 83% 128%, var(--glass-wave) 46%, light-dark(#c2b9ff, #342c76) 74%, var(--glass-ice) 74.4%, transparent 85%),
    linear-gradient(140deg, var(--glass-sky), var(--glass-depth) 65%, var(--glass-ice)));
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
/* Size the page canvas even when an exported example contains one small control. */
html:where(${scope}) { min-height: 100%; }
${panel} {
  background-color: var(--glass-surface);
  background-image: linear-gradient(130deg, #ffffff21, transparent 56%, #ffffff0f);
  backdrop-filter: blur(20px) saturate(115%);
  border-top-color: light-dark(#ffffffed, #ffffff82);
}
${scope} :is(.ui-select-menu, .ui-dropdown-menu-panel, .ui-context-menu-panel, .ui-popover-panel) {
  background-color: color-mix(in srgb, var(--popover) 87%, transparent);
}
${title} { font-weight: 630; letter-spacing: -.035em; }
${field}:where(:not(:disabled, [aria-invalid="true"])) {
  background-color: var(--glass-field);
  border-color: var(--glass-line);
  box-shadow: inset 0 1px 3px #0a235524, 0 1px 1px var(--glass-line);
}
${field}:focus-within:where(:not(:disabled)) {
  background-color: color-mix(in srgb, var(--card) 82%, transparent);
}
${button} {
  font-weight: 600;
  border-color: var(--glass-line);
  background-image: linear-gradient(110deg, transparent 35%, #ffffff38 49%, transparent 64%),
    linear-gradient(165deg, #ffffff26, transparent 47%, #14166e14);
  background-size: 250% 100%, 100% 100%;
  background-position: 100% 0, center;
  backdrop-filter: blur(10px);
}
${scope} .ui-button[data-variant="default"]:hover { background-color: var(--primary); }
${scope} .ui-button:is([data-variant="secondary"], [data-variant="outline"]) {
  color: var(--foreground);
  background-color: var(--glass-surface);
}
${tabs} [role="tablist"] {
  background: var(--glass-field);
  box-shadow: var(--glass-edge);
  backdrop-filter: blur(12px);
  border-radius: min(calc(var(--radius) * 2), 2rem);
  padding: 4px;
}
${tabs} [role="tab"] {
  border-radius: min(calc(var(--radius) * 2), 2rem);
  color: var(--muted-foreground);
  padding-inline: .8rem;
  height: 2rem;
}
${tabs} [role="tab"][aria-selected="true"] {
  background: color-mix(in srgb, var(--card) 76%, transparent);
  box-shadow: var(--glass-edge), 0 2px 6px #0f24482e;
  color: var(--foreground);
}
${scope} .ui-switch:not(:checked), ${scope} .ui-progress {
  background-color: var(--border);
  box-shadow: inset 0 1px 3px #0f244826, 0 1px 1px var(--glass-line);
}
${scope} .ui-switch::before { ${grip} }
${scope} .ui-slider { --muted: var(--border); }
${scope} .ui-chart { --chart-1: var(--glass-chart); }
${sliderThumb(grip + "width: 1.2rem; height: 1.2rem;")}
${progressFill("background-image: linear-gradient(#ffffff42, transparent 52%, #183aae22);")}
${scope} :is(.ui-button, .ui-input, .ui-select, .ui-textarea, .ui-slider, .ui-switch, [role="tab"]):focus-visible {
  outline: 2px solid var(--foreground);
  outline-offset: 2px;
}
${tabs} [role="tab"]:focus-visible { outline-offset: -2px; }

@media (prefers-reduced-motion: no-preference) {
  ${button} {
    transition: scale var(--glass-settle), translate var(--glass-settle), background-color 180ms ease;
  }
  @media (hover: hover) {
    ${button}:hover:not(:disabled):not(:active) {
      translate: 0 -1px;
      background-position: 0 0, center;
      transition: background-position .52s ease-out, translate var(--glass-settle), scale var(--glass-settle);
    }
  }
  ${button}:active:not(:disabled) { scale: .97 .94; transition-duration: 85ms; }
  ${tabs} [role="tab"] {
    transition: background-color .22s ease, box-shadow .22s ease, scale var(--glass-settle);
  }
  ${tabs} [role="tab"]:active:not(:disabled) { scale: .96 .92; }
  ${scope} .ui-switch::before { transition: transform var(--glass-settle), scale var(--glass-settle); }
  ${scope} .ui-switch:active:not(:disabled)::before { scale: 1.12 .95; }
  ${sliderThumb("transition: scale var(--glass-settle);")}
  ${scope} .ui-slider:active::-webkit-slider-thumb { scale: 1.28; }
  ${scope} .ui-slider:active::-moz-range-thumb { scale: 1.28; }
}
@media (prefers-reduced-transparency: reduce), (forced-colors: active) {
  ${scope} { --glass-surface: var(--card); --glass-field: var(--card); background-image: none; }
  ${panel}, ${button}, ${tabs} [role="tablist"] { backdrop-filter: none; background-image: none; }
}`
  },
}
