import type { Preset } from "./create-theme.ts"

type TextStyle = {
  text: string
  size?: number
  weight?: number
  color?: string
}
export type PageStyles = {
  controlRadius?: number
  menu?: NonNullable<Preset["imported"]>["menu"]
  heading?: TextStyle
  intro?: TextStyle
  action?: {
    text: string
    secondary?: string
    fill: string
    ink?: string
    size?: number
    height?: number
    radius?: number
  }
  tiles: { text: string; icon: string; radius: number; color: string }[]
  foreground?: string
  background?: string
  muted?: string
  border?: string
  surface?: string
  brand?: string
}

export type Design = {
  details?: PageStyles
  coverage?: { total: number; read: number }
  reference?: string
  token?: string
  name: string
  domain: string
  palette: string[]
  typeface: string
  radius: number | null
  spacing: number[]
  mode: "Light" | "Dark"
  font?: Preset["font"]
  base?: Preset["base"]
  category?: string
  description?: string
  advice?: string
  partial?: boolean
}

// Editorial theme studies. The first swatch drives controls, the second drives charts.
export const designs: Design[] = [
  {
    name: "Stripe",
    domain: "stripe.com",
    category: "Payments",
    palette: ["#533AFD", "#665EFD", "#061B31", "#E5EDF5", "#F8FAFD", "#FFFFFF"],
    token: "--hds-color-core-brand-600",
    typeface: "Söhne",
    font: "Inter",
    base: "Slate",
    radius: 4,
    spacing: [4, 8, 16, 24, 32],
    mode: "Light",
    description:
      "Violet actions stand out against a cool white canvas. Deep navy text keeps amounts, labels and table rows easy to scan.",
    advice:
      "Keep violet for the next step in a payment flow. Give the total more weight than the currency label and use a lighter violet to trace a trend across the chart.",
  },
  {
    name: "Linear",
    domain: "linear.app",
    category: "Productivity",
    palette: ["#7170FF", "#828FFF", "#F7F8F8", "#8A8F98", "#23252A", "#08090A"],
    token: "--color-accent",
    typeface: "Inter",
    font: "Inter",
    base: "Zinc",
    radius: 6,
    spacing: [4, 8, 12, 16, 24],
    mode: "Dark",
    description:
      "Thin dividers separate dense issue lists. A cool indigo accent picks out the active control from layers of charcoal.",
    advice:
      "Build the list from compact rows and align status icons in one column. Reserve a solid indigo fill for the main action so quieter filters stay in the background.",
  },
  {
    name: "Vercel",
    domain: "vercel.com",
    category: "Developer tools",
    palette: ["#000000", "#0070F7", "#666666", "#EAEAEA", "#FAFAFA", "#FFFFFF"],
    token: "--geist-foreground",
    typeface: "Geist",
    font: "Geist",
    base: "Neutral",
    radius: 6,
    spacing: [4, 8, 16, 24, 32],
    mode: "Light",
    description:
      "Black actions, hairline borders and Geist typography give deployment history a clear hierarchy. Blue marks a separate data series.",
    advice:
      "Pair short headings with fixed-width commit IDs. Keep the deploy button black and use a thin outline for secondary actions like viewing logs.",
  },
  {
    name: "Notion",
    domain: "notion.com",
    category: "Productivity",
    palette: ["#097FE8", "#FFB110", "#191918", "#615D59", "#F6F5F4", "#FFFFFF"],
    token: "--tatami-color-blue-500",
    typeface: "NotionInter",
    font: "Inter",
    base: "Stone",
    radius: 4,
    spacing: [4, 8, 12, 24, 40],
    mode: "Light",
    description:
      "Warm neutrals and generous margins put the document first. Blue highlights the few actions that change a workspace.",
    advice:
      "Use a pale sidebar to separate navigation from the page. Keep inline tools small and let the document title establish the vertical rhythm.",
  },
  {
    name: "Spotify",
    domain: "spotify.com",
    category: "Music",
    palette: ["#1ED760", "#1DB954", "#121212", "#1F1F1F", "#B3B3B3", "#FFFFFF"],
    reference: "https://www.spotify.com/us/free/",
    token: "--text-bright-accent",
    typeface: "Spotify Mix",
    font: "Figtree",
    base: "Neutral",
    radius: 999,
    spacing: [4, 8, 16, 24, 32],
    mode: "Dark",
    description:
      "Bright green on near-black makes a single playback control easy to find. Gray text separates track details from titles.",
    advice:
      "Keep play and pause in the same position. Let the active track carry the green accent and use short, rounded controls for the queue.",
  },
  {
    name: "GitHub",
    domain: "github.com",
    category: "Developer tools",
    palette: ["#1F883D", "#0969DA", "#1F2328", "#59636E", "#D1D9E0", "#F6F8FA"],
    token: "--bgColor-success-emphasis",
    typeface: "System UI",
    font: "System",
    base: "Gray",
    radius: 6,
    spacing: [4, 8, 16, 24, 32],
    mode: "Light",
    description:
      "Green confirms a change, blue opens a destination and soft gray groups related files. Compact rows leave room for long names.",
    advice:
      "Give the merge action the strongest fill. Set repository paths apart from supporting metadata and keep a visible text label beside each status icon.",
  },
]
