export const bases = {
  Neutral: [
    "#171717",
    "#737373",
    "#f5f5f5",
    "#262626",
    "#171717",
    "#0a0a0a",
    "#a3a3a3",
  ],
  Gray: [
    "#111827",
    "#4b5563",
    "#f3f4f6",
    "#1f2937",
    "#151c27",
    "#090e17",
    "#9ca3af",
  ],
  Zinc: [
    "#18181b",
    "#52525b",
    "#f4f4f5",
    "#27272a",
    "#18181b",
    "#09090b",
    "#a1a1aa",
  ],
  Slate: [
    "#0f172a",
    "#475569",
    "#f1f5f9",
    "#1e293b",
    "#141d2e",
    "#080e1a",
    "#94a3b8",
  ],
  Stone: [
    "#1c1917",
    "#57534e",
    "#f5f5f4",
    "#292524",
    "#1c1917",
    "#0c0a09",
    "#a8a29e",
  ],
  Forest: [
    "#102e24",
    "#416455",
    "#e7f4ed",
    "#142e25",
    "#0b1c16",
    "#06100c",
    "#97b9a7",
  ],
  Paper: [
    "#242535",
    "#555b71",
    "#f2efe7",
    "#30303d",
    "#22222c",
    "#181820",
    "#b9b8cb",
  ],
  Cream: [
    "#171512",
    "#494139",
    "#fffaf0",
    "#372e25",
    "#29231d",
    "#171512",
    "#e1d8cc",
  ],
}
export const colors = {
  Neutral: ["#171717", "#fafafa"],
  Blue: ["#2563eb", "#93c5fd"],
  Violet: ["#7c3aed", "#c4b5fd"],
  Green: ["#15803d", "#86efac"],
  Teal: ["#0d9488", "#5eead4"],
  Orange: ["#ea580c", "#fdba74"],
  Rose: ["#e11d48", "#fda4af"],
  Red: ["#dc2626", "#fca5a5"],
  Amber: ["#f59e0b", "#fcd34d"],
  Pink: ["#db2777", "#f9a8d4"],
  Mint: ["#007342", "#63f5aa"],
  Ink: ["#284bc3", "#9ebaff"],
  Lemon: ["#ffda32", "#ffe145"],
  Wine: ["#8b2838", "#ffacb4"],
  Lime: ["#95e938", "#a3f04a"],
  Gold: ["#855623", "#e7c283"],
  Volt: ["#c2f421", "#daff32"],
}
export const radii = {
  None: "0px",
  Small: "0.375rem",
  Medium: "0.625rem",
  Large: "1rem",
  Full: "999px",
}
export const fontFallbacks = {
  Geist: "system-ui, sans-serif",
  Inter: "system-ui, sans-serif",
  Roboto: "system-ui, sans-serif",
  "Geist Mono": "ui-monospace, monospace",
  "Playpen Sans": '"Comic Sans MS", cursive',
  Fraunces: "Georgia, serif",
  Fredoka: '"Arial Rounded MT Bold", system-ui, sans-serif',
  Cinzel: "Georgia, serif",
  "Exo 2": "system-ui, sans-serif",
  Figtree: "system-ui, sans-serif",
  "Pixelify Sans": "ui-monospace, monospace",
  "DM Sans": "Arial, sans-serif",
  "Bricolage Grotesque": "Arial, sans-serif",
  System: "system-ui, sans-serif",
}
export const fonts = keys(fontFallbacks)
const weightRanges: Partial<Record<(typeof fonts)[number], string>> = {
  "Playpen Sans": "100 800",
  Fredoka: "300 700",
  Cinzel: "400 900",
  Figtree: "300 900",
  "Pixelify Sans": "400 700",
  "DM Sans": "100 1000",
  "Bricolage Grotesque": "200 800",
}
export function fontWeights(font: (typeof fonts)[number]) {
  return weightRanges[font] ?? "100 900"
}
export function fontAsset(font: keyof typeof fontFallbacks) {
  return font === "System" ? "" : font.toLowerCase().replaceAll(" ", "-")
}
export const iconSets = ["Lucide", "Tabler"] as const
export const modes = ["Light", "Dark", "System"] as const
type Color = keyof typeof colors | `#${string}`
// Order is part of the shared preset format.
export const advancedColors = [
  "background",
  "foreground",
  "muted-foreground",
  "primary-foreground",
  "border",
  "card",
] as const
export type AdvancedColor = (typeof advancedColors)[number]
export type ThemeOptions = {
  overrides?: Partial<Record<AdvancedColor, string>>
  imported?: {
    mode: "Light" | "Dark"
    background?: string
    foreground?: string
    muted?: string
    surface?: string
    border?: string
    ink?: string
    cardRadius?: number
    buttonRadius?: number
    controlRadius?: number
    menu?: {
      radius?: number
      padding?: number
      itemRadius?: number
      itemHeight?: number
      background?: string
      foreground?: string
      hover?: string
    }
    height?: number
  }
  base: keyof typeof bases
  primary: Color
  chart: Color | "Auto"
  font: (typeof fonts)[number]
  icons: (typeof iconSets)[number]
  radius: keyof typeof radii
  mode: (typeof modes)[number]
}
export function keys<T extends object>(obj: T) {
  return Object.keys(obj) as (keyof T & string)[]
}
export function palette(value: Color) {
  return value in colors ? colors[value as keyof typeof colors] : [value, value]
}

// Shared values for the CSS generator. Optional tokens add rules only when needed.
export const layout = {
  cardSpace: "1.25rem",
  cardRadiusScale: 1.55,
  cardShadow: "0 0 0 1px var(--border), 0 2px 3px #00000008",
  buttonHeight: "2.125rem",
  pillButtons: false,
  borderContrast: 14,
}

export const hardEdges = {
  panelBorder: "2px solid var(--foreground)",
  buttonShadow: "2px 2px var(--foreground)",
  switchShadow: "inset 0 0 0 1.5px var(--foreground)",
}

type LayoutTokens = Partial<typeof layout> & {
  cardBorder?: string
  panelBorder?: string
  buttonShadow?: string
  switchShadow?: string
  progressHeight?: string
}

export function selectors(scope: string) {
  const panel = `${scope} :is(.ui-card, .ui-alert, .ui-dialog-panel, .ui-alert-dialog-panel, .ui-popover-panel, .ui-hover-card-panel, .ui-dropdown-menu-panel, .ui-context-menu-panel, .ui-select-menu)`
  const title = `${scope} :is(.ui-card > header, .ui-dialog-panel, .ui-alert-dialog-panel) > :is(h2, h3, strong)`
  const field = `${scope} :is(.ui-input, .ui-select, .ui-textarea, .ui-combobox, .ui-tags-input)`
  // An ID on a preview would override the joined corners defined by ButtonGroup.
  const buttonScope = scope.includes("#") ? `:where(${scope})` : scope
  const button = `${buttonScope} .ui-button:is([data-variant="default"], [data-variant="outline"], [data-variant="secondary"])`
  const selectedTab = `${scope} .ui-tabs [role="tab"][aria-selected="true"]`
  // Keep the same interaction states on textured surfaces, regardless of the finish.
  const surfaceControls = `
${button}, ${selectedTab} { font-weight: 700; }
${scope} .ui-button[data-variant="default"]:hover { background-color: var(--primary); }
${scope} .ui-button[data-variant="outline"] { background-color: var(--card); }
${scope} .ui-button[data-variant="link"] {
  color: var(--foreground);
  text-decoration: underline 2px var(--primary);
  text-underline-offset: 3px;
}
${button}:hover:not(:disabled) { filter: brightness(1.06); }
${selectedTab}, ${selectedTab}:hover {
  background-color: var(--primary);
  color: var(--primary-foreground);
}
${scope} .ui-badge[data-variant="default"] {
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.6875rem;
  font-weight: 700;
}
${scope} :is(.ui-button, .ui-input, .ui-textarea, .ui-select, .ui-switch, .ui-slider, .ui-checkbox, [role="tab"]):focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
${scope} .ui-tabs [role="tab"]:focus-visible { outline-offset: -2px; }`
  const outlinedControls = `
${button}, ${field} {
  border: 2px solid var(--foreground);
}
${button} { font-weight: 750; }
${scope} .ui-button[data-variant="default"]:hover {
  background-color: var(--primary);
  filter: brightness(1.08);
}
${scope} .ui-button[data-variant="outline"], ${field} {
  background-color: var(--card);
}
${scope} .ui-button[data-variant="link"] {
  color: var(--foreground);
  text-decoration: underline 2px var(--primary);
  text-underline-offset: 3px;
}
${scope} .ui-switch {
  border-color: var(--foreground);
}
${scope} .ui-switch:not(:checked) { background: var(--card); }
${scope} .ui-switch::before { background: var(--foreground); }
${scope} .ui-switch:checked::before { background: var(--primary-foreground); }
${selectedTab} {
  color: var(--primary-foreground);
  background: var(--primary);
  box-shadow: inset 0 0 0 2px var(--foreground);
}
${scope} :is(.ui-button, .ui-input, .ui-textarea, .ui-select, .ui-switch, .ui-slider, .ui-checkbox, [role="tab"]):focus-visible {
  outline: 2px solid var(--foreground);
  outline-offset: 3px;
}`
  // Browsers discard selector lists that contain another engine's pseudo-element.
  const sliderThumb = (css: string) =>
    `${scope} .ui-slider::-webkit-slider-thumb {${css}}\n${scope} .ui-slider::-moz-range-thumb {${css}}`
  const progressFill = (css: string) =>
    `${scope} .ui-progress::-webkit-progress-value {${css}}\n${scope} .ui-progress::-moz-progress-bar {${css}}`
  return {
    scope,
    panel,
    title,
    field,
    button,
    selectedTab,
    surfaceControls,
    outlinedControls,
    sliderThumb,
    progressFill,
  }
}

export type StyleDefinition = {
  keywords?: string
  defaults: Partial<
    Pick<ThemeOptions, "base" | "primary" | "font" | "radius" | "mode">
  >
  headingFont?: ThemeOptions["font"]
  tokens?: LayoutTokens
  previewBackground?: string
  rules?: (
    targets: ReturnType<typeof selectors>,
    preset: ThemeOptions
  ) => string
}
