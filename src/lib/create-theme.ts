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
}
export const radii = {
  None: "0px",
  Small: "0.375rem",
  Medium: "0.625rem",
  Large: "1rem",
  Full: "999px",
}
export const fonts = ["Geist", "Inter", "Roboto", "System"] as const
export const styles = ["Default", "Minimal", "Rounded", "Compact"] as const
export const iconSets = ["Lucide", "Tabler"] as const
export const modes = ["Light", "Dark", "System"] as const
type Color = keyof typeof colors | `#${string}`
export type Preset = {
  style: (typeof styles)[number]
  base: keyof typeof bases
  primary: Color
  chart: Color | "Auto"
  font: (typeof fonts)[number]
  icons: (typeof iconSets)[number]
  radius: keyof typeof radii
  mode: (typeof modes)[number]
}
export const initial: Preset = {
  style: "Default",
  base: "Neutral",
  primary: "Neutral",
  chart: "Auto",
  font: "Geist",
  icons: "Lucide",
  radius: "Medium",
  mode: "System",
}
export function keys<T extends object>(obj: T) {
  return Object.keys(obj) as (keyof T & string)[]
}
const choices = {
  style: styles,
  base: keys(bases),
  primary: keys(colors),
  chart: ["Auto", ...keys(colors)],
  font: fonts,
  icons: iconSets,
  radius: keys(radii),
  mode: modes,
}
export function encode(p: Preset) {
  return keys(initial)
    .map((k) => p[k])
    .join(".")
}
// The URL is untrusted. Only allow known options and complete RGB hex values.
export function decode(value: unknown): Preset {
  const parts = typeof value === "string" ? value.split(".") : []
  const p = { ...initial }
  keys(initial).forEach((key, i) => {
    const choice = parts[i]
    if (
      (choices[key] as readonly string[]).includes(choice) ||
      ((key === "primary" || key === "chart") &&
        /^#[a-f0-9]{6}(?:[a-f0-9]{2})?$/i.test(choice))
    )
      Object.assign(p, { [key]: choice })
  })
  return p
}
export function shuffle(mode: Preset["mode"]) {
  const values = keys(initial).map((key) => {
    const list = choices[key]
    return list[Math.floor(Math.random() * list.length)]
  })
  return { ...decode(values.join(".")), mode, chart: "Auto" as const }
}
export function palette(value: Color) {
  return value in colors ? colors[value as keyof typeof colors] : [value, value]
}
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
      ? "system-ui, sans-serif"
      : `"${p.font}", "${p.font} Variable", system-ui, sans-serif`
  const load =
    fontUrl && p.font !== "System"
      ? `@font-face {
  font-family: "${p.font}";
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url("${fontUrl}") format("woff2");
}

`
      : ""
  const radius = radii[p.radius]
  const compact = p.style === "Compact"
  const minimal = p.style === "Minimal"
  const rounded = p.style === "Rounded"
  const scheme = p.mode === "System" ? "light dark" : p.mode.toLowerCase()
  return (
    load +
    `${scope} {
  color-scheme: ${scheme};
  --font-sans: ${face};
  --radius: ${radius};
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
  --border: color-mix(in srgb, var(--foreground) ${minimal ? 9 : 14}%, var(--card));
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
  --space: ${compact ? "0.875rem" : rounded ? "1.5rem" : "1.25rem"};
  border-radius: min(calc(var(--radius) * ${rounded ? 2 : 1.55}), 2rem);
  box-shadow: ${minimal ? "none" : "0 0 0 1px var(--border), 0 2px 3px #00000008"};
  ${minimal ? "border: 1px solid var(--border);" : ""}
}
${scope} :is(.ui-dialog-panel,.ui-popover-panel,.ui-select-menu,.ui-dropdown-menu-panel,.ui-textarea) {
  border-radius: min(var(--radius), 1.25rem);
}
${scope} .ui-button[data-size="default"] {
  --btn-height: ${compact ? "1.75rem" : rounded ? "2.5rem" : "2.125rem"};
  --btn-radius: ${rounded && p.radius !== "None" ? "999px" : "var(--radius)"};
}
${scope} :is(.ui-button,.ui-input,.ui-select,.ui-textarea,.ui-chart text) {
  font-family: var(--font-sans);
}
`.replace(/\n +\n/g, "\n")
  )
}
