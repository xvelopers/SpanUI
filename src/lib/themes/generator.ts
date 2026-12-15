import { styleRegistry, type Preset } from "./index.ts"
import {
  bases,
  fontFallbacks,
  fontWeights,
  layout,
  palette,
  radii,
  selectors,
} from "./tokens.ts"

function ink(hex: string, background: string) {
  const alpha = parseInt(hex.slice(7) || "ff", 16) / 255
  const [r, g, b] = [1, 3, 5].map((i) => {
    const value = parseInt(hex.slice(i, i + 2), 16)
    const base = parseInt(background.slice(i, i + 2), 16)
    const n = (value * alpha + base * (1 - alpha)) / 255
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
  })
  return r * 0.2126 + g * 0.7152 + b * 0.0722 > 0.179 ? "#000000" : "#ffffff"
}

export function themeCSS(p: Preset, scope = ":root", fontUrl = "") {
  const [fg, muted, soft, deep, card, night, gray] = bases[p.base]
  const primary = palette(p.primary)
  const chart = p.chart === "Auto" ? primary : palette(p.chart)
  const pair = (a: string, b: string) => `light-dark(${a}, ${b})`
  const face =
    p.font === "System"
      ? fontFallbacks.System
      : `"${p.font}", "${p.font} Variable", ${fontFallbacks[p.font]}`
  const load =
    fontUrl && p.font !== "System"
      ? `@font-face {
  font-family: "${p.font}";
  font-style: normal;
  font-weight: ${fontWeights(p.font)};
  font-display: swap;
  src: url("${fontUrl}") format("woff2");
}

`
      : ""
  const radius = radii[p.radius]
  const definition = styleRegistry[p.style]
  const tokens = { ...layout, ...definition.tokens }
  const targets = selectors(scope)
  const { panel, button } = targets
  const optional = [
    tokens.panelBorder && `--panel-border: ${tokens.panelBorder};`,
    tokens.buttonShadow && `--button-shadow: ${tokens.buttonShadow};`,
    tokens.switchShadow && `--switch-shadow: ${tokens.switchShadow};`,
    tokens.progressHeight && `--progress-height: ${tokens.progressHeight};`,
  ]
    .filter(Boolean)
    .join("\n  ")
  const additions = [
    tokens.panelBorder &&
      `${panel} {
  border: var(--panel-border);
  box-shadow: var(--card-shadow);
}`,
    tokens.buttonShadow &&
      `${button}:not(:focus-visible) {
  box-shadow: var(--button-shadow);
}`,
    tokens.switchShadow &&
      `${scope} .ui-switch { border-color: var(--foreground); }
${scope} .ui-switch::before { box-shadow: var(--switch-shadow); }`,
    tokens.progressHeight &&
      `${scope} .ui-progress { height: var(--progress-height); }`,
    definition.rules?.(targets),
  ]
    .filter(Boolean)
    .join("\n")
  const scheme = p.mode === "System" ? "light dark" : p.mode.toLowerCase()
  return (
    load +
    `${scope} {
  color-scheme: ${scheme};
  --font-sans: ${face};
  --radius: ${radius};
  --card-space: ${tokens.cardSpace};
  --card-shadow: ${tokens.cardShadow};
  --button-height: ${tokens.buttonHeight};
  ${optional}
  --background: ${pair("#ffffff", night)};
  --foreground: ${pair(fg, "#fafafa")};
  --card: ${pair("#ffffff", card)};
  --card-foreground: var(--foreground);
  --popover: var(--card);
  --popover-foreground: var(--foreground);
  --primary: ${pair(primary[0], primary[1])};
  --primary-foreground: ${pair(ink(primary[0], "#ffffff"), ink(primary[1], night))};
  --secondary: ${pair(soft, deep)};
  --secondary-foreground: var(--foreground);
  --muted: var(--secondary);
  --muted-foreground: ${pair(muted, gray)};
  --accent: color-mix(in srgb, var(--primary) 12%, var(--card));
  --accent-foreground: var(--foreground);
  --border: color-mix(in srgb, var(--foreground) ${tokens.borderContrast}%, var(--card));
  --input: var(--border);
  --ring: var(--primary);
  --chart-1: ${pair(chart[0], chart[1])};
  --sidebar: var(--muted);
  --sidebar-foreground: var(--foreground);
  --sidebar-primary: var(--primary);
  --sidebar-primary-foreground: var(--primary-foreground);
  --sidebar-accent: var(--accent);
  --sidebar-border: var(--border);
  font-family: var(--font-sans);
  color: var(--foreground);
  background: var(--background);
}

${scope} .ui-card {
  --space: var(--card-space);
  border-radius: min(calc(var(--radius) * ${tokens.cardRadiusScale}), 2rem);
  box-shadow: var(--card-shadow);
  ${tokens.cardBorder ? `border: ${tokens.cardBorder};` : ""}
}
${scope} :is(.ui-dialog-panel,.ui-popover-panel,.ui-select-menu,.ui-dropdown-menu-panel,.ui-textarea) {
  border-radius: min(var(--radius), 1.25rem);
}
${scope} .ui-button[data-size="default"],
${scope} .ui-button-group > .ui-button:is([data-size="icon"], :not([data-size])) {
  --btn-height: var(--button-height);
  --btn-radius: ${tokens.pillButtons && p.radius !== "None" ? "999px" : "var(--radius)"};
}
${scope} :is(.ui-button,.ui-input,.ui-select,.ui-textarea,.ui-chart text) {
  font-family: var(--font-sans);
}
`.replace(/\n +\n/g, "\n") +
    (additions ? additions.trimEnd() + "\n" : "")
  )
}
