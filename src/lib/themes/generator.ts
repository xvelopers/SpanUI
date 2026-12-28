import { styleRegistry, type Preset } from "./index.ts"
import { isDefaultNeutral, themeBase, themePalette } from "./styles/default.ts"
import {
  advancedColors,
  fontFallbacks,
  fontWeights,
  layout,
  radii,
  selectors,
} from "./tokens.ts"

function rgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
}

function over(hex: string, base: number[]) {
  const alpha = parseInt(hex.slice(7) || "ff", 16) / 255
  return rgb(hex).map((value, i) => value * alpha + base[i] * (1 - alpha))
}

function luminance(channels: number[]) {
  const [r, g, b] = channels.map((n) =>
    n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
  )
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}

export function buttonContrast(
  text: string,
  primary: string,
  card: string,
  background: string
) {
  const fill = over(primary, over(card, rgb(background)))
  const a = luminance(fill)
  const b = luminance(over(text, fill))
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

function ink(primary: string, card: string, background: string) {
  const fill = over(primary, over(card, rgb(background)))
  return luminance(fill) > Math.sqrt(0.05 * 1.05) - 0.05 ? "#000000" : "#ffffff"
}

// An explicit font choice replaces both faces, including for System.
export function themeFonts(p: Preset) {
  const { defaults, headingFont } = styleRegistry[p.style]
  if (p.font === "System") return []
  return headingFont && p.font === defaults.font
    ? [p.font, headingFont]
    : [p.font]
}

function fontStack(font: Preset["font"]) {
  return font === "System"
    ? fontFallbacks.System
    : `"${font}", "${font} Variable", ${fontFallbacks[font]}`
}

export function themeCSS(
  p: Preset,
  scope = ":root",
  fontUrl?: (font: Preset["font"]) => string
) {
  const [fg, muted, soft, deep, card, night, gray] = themeBase(p)
  const neutral = isDefaultNeutral(p)
  const neutralAction = neutral && p.primary === "Neutral"
  const primary = themePalette(p, p.primary)
  const chart = p.chart === "Auto" ? primary : themePalette(p, p.chart)
  const pair = (a: string, b: string) => `light-dark(${a}, ${b})`
  const fonts = themeFonts(p)
  const load = fontUrl
    ? fonts
        .map(
          (font) => `@font-face {
  font-family: "${font}";
  font-style: normal;
  font-weight: ${fontWeights(font)};
  font-display: swap;
  src: url("${fontUrl(font)}") format("woff2");
}

`
        )
        .join("")
    : ""
  const source = p.imported
  // A pill is a button shape, not the corner radius for the entire kit.
  // Older imported links only contain the action radius.
  const actionRadius =
    source?.buttonRadius ?? (source && p.radius === "Full" ? 999 : undefined)
  const radius =
    source?.controlRadius != null
      ? source.controlRadius + "px"
      : actionRadius == null
        ? radii[p.radius]
        : actionRadius > 24
          ? radii.Medium
          : actionRadius + "px"
  const sourced = (value: string | undefined, day: string, dark: string) =>
    pair(
      source?.mode === "Light" && value ? value : day,
      source?.mode === "Dark" && value ? value : dark
    )
  const definition = styleRegistry[p.style]
  const tokens = { ...layout, ...definition.tokens }
  const primaryInk = neutralAction
    ? pair("#fafafa", "#171717")
    : sourced(
        source?.ink,
        ink(
          primary[0],
          p.overrides?.card ?? "#ffffff",
          p.overrides?.background ?? "#ffffff"
        ),
        ink(
          primary[1],
          p.overrides?.card ?? card,
          p.overrides?.background ?? night
        )
      )
  const border = neutral
    ? pair("#e5e5e5", "rgb(255 255 255 / 10%)")
    : source?.border && source.mode === p.mode
      ? source.border
      : `color-mix(in srgb, var(--foreground) ${tokens.borderContrast}%, var(--card))`
  const accentText =
    neutral && !p.overrides?.foreground
      ? pair("#171717", "#fafafa")
      : "var(--foreground)"
  const buttonRadius =
    actionRadius != null
      ? actionRadius + "px"
      : tokens.pillButtons && p.radius !== "None"
        ? "999px"
        : "var(--radius)"
  const targets = selectors(scope)
  const { panel, button } = targets
  const optional = [
    fonts[1] && `--font-heading: ${fontStack(fonts[1])};`,
    tokens.panelBorder && `--panel-border: ${tokens.panelBorder};`,
    tokens.buttonShadow && `--button-shadow: ${tokens.buttonShadow};`,
    tokens.switchShadow && `--switch-shadow: ${tokens.switchShadow};`,
    tokens.progressHeight && `--progress-height: ${tokens.progressHeight};`,
  ]
    .filter(Boolean)
    .join("\n  ")
  // Style recipes can redefine tokens. User choices take precedence over them.
  const overrides = advancedColors.flatMap((key) =>
    p.overrides?.[key] ? ["  --" + key + ": " + p.overrides[key] + ";"] : []
  )
  if (p.overrides?.background)
    overrides.push("  background: var(--background);")
  const menu = source?.menu
  const panels = `${scope} :is(.ui-context-menu-panel, .ui-dropdown-menu-panel, .ui-select-menu, .ui-combobox [role="listbox"], .ui-menubar details > div)`
  const item = `${panels} :is([role^="menuitem"], [role="option"], .ui-menubar details > div > :is(a, button))`
  const additions = [
    actionRadius != null &&
      `${scope} .ui-button:not(.ui-context-menu) {
  --btn-radius: ${buttonRadius};
}`,
    menu &&
      `${panels} {
  border: 1px solid var(--border);
  border-radius: ${menu.radius != null ? menu.radius + "px" : "min(calc(var(--radius) * 1.3), 1.25rem)"};
  padding: ${menu.padding ?? 4}px;
  background: ${menu.background && !p.overrides?.card ? sourced(menu.background, "var(--popover)", "var(--popover)") : "var(--popover)"};
  color: ${menu.foreground && !p.overrides?.foreground ? sourced(menu.foreground, "var(--popover-foreground)", "var(--popover-foreground)") : "var(--popover-foreground)"};
  box-shadow: 0 10px 15px -3px #00000014, 0 4px 6px -4px #00000014;
}
${item} {
  box-sizing: border-box;
  border-radius: ${menu.itemRadius != null ? menu.itemRadius + "px" : "min(var(--radius), 0.75rem)"};
  ${menu.itemHeight ? "min-height: " + menu.itemHeight + "px; align-content: center;" : ""}
}
${item}:is(:hover, :focus, [aria-expanded="true"], [data-active="true"]):not(:disabled, [aria-disabled="true"]) {
  background: ${menu.hover && !p.overrides?.card && !p.overrides?.foreground ? sourced(menu.hover, "var(--muted)", "var(--muted)") : "var(--muted)"};
  color: inherit;
}
${item}:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: -2px;
}
${scope} .ui-select-menu [aria-selected="true"]::after {
  top: 50%;
  transform: translateY(-60%) rotate(45deg);
}`,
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
    definition.rules?.(targets, p),
    overrides.length && scope + " {\n" + overrides.join("\n") + "\n}",
    p.overrides?.card && scope + " .ui-card { background-color: var(--card); }",
    p.overrides?.["primary-foreground"] &&
      scope +
        ' .ui-button[data-variant="default"] { color: var(--primary-foreground); }',
  ]
    .filter(Boolean)
    .join("\n")
  const scheme = p.mode === "System" ? "light dark" : p.mode.toLowerCase()
  return (
    load +
    (scope === ":root"
      ? `:where(body) {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
:where(*, *::before, *::after) {
  box-sizing: border-box;
}

`
      : "") +
    `${scope} {
  color-scheme: ${scheme};
  --font-sans: ${fontStack(p.font)};
  --radius: ${radius};
  --card-space: ${tokens.cardSpace};
  --card-shadow: ${tokens.cardShadow};
  --button-height: ${source?.height ? source.height + "px" : tokens.buttonHeight};
  ${optional}
  --background: ${sourced(source?.background, "#ffffff", night)};
  --foreground: ${sourced(source?.foreground, fg, "#fafafa")};
  --card: ${pair("#ffffff", card)};
  --card-foreground: var(--foreground);
  --popover: var(--card);
  --popover-foreground: var(--foreground);
  --primary: ${pair(primary[0], primary[1])};
  --primary-foreground: ${primaryInk};
  --secondary: ${sourced(source?.surface, soft, deep)};
  --secondary-foreground: ${accentText};
  --muted: var(--secondary);
  --muted-foreground: ${sourced(source?.muted, muted, gray)};
  --accent: ${neutralAction ? "var(--muted)" : "color-mix(in srgb, var(--primary) 12%, var(--card))"};
  --accent-foreground: ${accentText};
  --border: ${border};
  --input: ${neutral && !p.overrides?.border ? pair("#e5e5e5", "rgb(255 255 255 / 15%)") : "var(--border)"};
  --ring: ${neutralAction ? pair("#a1a1a1", "#737373") : "var(--primary)"};
  --chart-1: ${pair(chart[0], chart[1])};
  --sidebar: ${neutral ? pair("#fafafa", "#171717") : "var(--muted)"};
  --sidebar-foreground: var(--foreground);
  --sidebar-primary: ${neutralAction ? pair("#171717", "oklch(0.488 0.243 264.376)") : "var(--primary)"};
  --sidebar-primary-foreground: ${neutralAction ? "#fafafa" : "var(--primary-foreground)"};
  --sidebar-accent: var(--accent);
  --sidebar-accent-foreground: var(--accent-foreground);
  --sidebar-border: var(--border);
  --sidebar-ring: var(--ring);
  font-family: var(--font-sans);
  color: var(--foreground);
  background: var(--background);
}

${scope} .ui-card {
  --space: var(--card-space);
  border-radius: ${source?.cardRadius != null ? source.cardRadius + "px" : "min(calc(var(--radius) * " + tokens.cardRadiusScale + "), 2rem)"};
  box-shadow: var(--card-shadow);
  ${tokens.cardBorder ? `border: ${tokens.cardBorder};` : ""}
}
${scope} :is(.ui-dialog-panel,.ui-popover-panel,.ui-select-menu,.ui-dropdown-menu-panel,.ui-textarea) {
  border-radius: min(var(--radius), 1.25rem);
}
${scope} .ui-button[data-size="default"],
${scope} .ui-button-group > .ui-button:is([data-size="icon"], :not([data-size])) {
  --btn-height: var(--button-height);
  --btn-radius: ${buttonRadius};
}
${scope} :is(.ui-button,.ui-input,.ui-select,.ui-textarea,.ui-chart text) {
  font-family: var(--font-sans);
}
`.replace(/\n +\n/g, "\n") +
    (additions ? additions.trimEnd() + "\n" : "")
  )
}
