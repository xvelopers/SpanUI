import type { CSSProperties } from "react"
import {
  Blend,
  Box,
  BriefcaseBusiness,
  Candy,
  Check,
  ChevronDown,
  Circle,
  Crown,
  Droplets,
  Feather,
  Flag,
  Grid2X2,
  Heart,
  Layers,
  Minus,
  Mountain,
  Orbit,
  Origami,
  Pencil,
  Shapes,
  Shuffle,
  SlidersHorizontal,
  SlidersVertical,
  Terminal,
  Ticket,
  Trees,
  Waves,
  Wind,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { DropdownMenu } from "@spanui/react/dropdown-menu"
import { DropdownMenuTrigger } from "@spanui/react/dropdown-menu-trigger"
import { DropdownMenuItem } from "@spanui/react/dropdown-menu-item"
import { useFramework } from "../framework-provider"
import Link from "../site-link"
import { encode, styles, type Preset } from "@/lib/create-theme"
import "./showcase-styles.css"

type Style = Preset["style"]
const featured: Style[] = [
  "Default",
  "Terminal",
  "Sketch",
  "Adventure",
  "Pixel",
]

// Each style has a recognizable mark without loading its font or rendering a full preview.
const marks: Record<Style, [LucideIcon, string, string]> = {
  Default: [Layers, "#2563cf", "#deeeff"],
  Minimal: [Minus, "#964519", "#ffe4cc"],
  Rounded: [Circle, "#7940c9", "#f0e2ff"],
  Compact: [Grid2X2, "#0b7560", "#cef5e8"],
  Terminal: [Terminal, "#77ffb6", "#0f3026"],
  Sketch: [Pencil, "#985912", "#ffedb5"],
  Brutalist: [Box, "#2a2205", "#ffdf36"],
  Editorial: [Feather, "#8b2838", "#f6e5dc"],
  Adventure: [Mountain, "#246529", "#d4f5b0"],
  Fantasy: [Crown, "#ffda85", "#382948"],
  Racing: [Flag, "#cdff42", "#23233a"],
  Risograph: [Blend, "#bb3030", "#ffd1c9"],
  Bauhaus: [Shapes, "#263e9e", "#ffdb62"],
  Comic: [Zap, "#24203a", "#78e4ff"],
  Pixel: [Heart, "#b62264", "#ffddeb"],
  Origami: [Origami, "#a8331f", "#ffe3d7"],
  Studio: [SlidersVertical, "#ffb061", "#303235"],
  Aqua: [Droplets, "#135cb0", "#c5eaff"],
  Ticket: [Ticket, "#842b2a", "#ffe1ce"],
  Woodland: [Trees, "#34551d", "#d8eba7"],
  Hologram: [Orbit, "#7cf2ff", "#423478"],
  Gummy: [Candy, "#a4108f", "#ffdaff"],
  Leather: [BriefcaseBusiness, "#ffdda4", "#723e27"],
  "Liquid Glass": [Waves, "#124ece", "#c5e7ff"],
  Toolfolk: [Wrench, "#171512", "#ff601f"],
  Breeze: [Wind, "#bd3616", "#ffe4da"],
}

function Mark({ name }: { name: Style }) {
  const [Icon, color, background] = marks[name]
  return (
    <span
      className="style-mark"
      style={{ color, background }}
      aria-hidden="true"
    >
      <Icon size={15} strokeWidth={2.25} />
    </span>
  )
}

export function ShowcaseStyles({
  preset,
  select,
}: {
  preset: Preset
  select: (style: Style) => void
}) {
  const { framework } = useFramework()
  const current = preset.style
  function shuffle() {
    const others = styles.filter((style) => style !== current)
    select(others[Math.floor(Math.random() * others.length)])
  }
  return (
    <div
      className="showcase-styles"
      role="group"
      aria-label="Preview styles"
      style={{ "--style-count": styles.length } as CSSProperties}
    >
      {featured.map((style) => (
        <button
          key={style}
          type="button"
          className="style-shortcut"
          aria-pressed={current === style}
          onClick={() => select(style)}
        >
          <Mark name={style} />
          {style}
        </button>
      ))}
      <DropdownMenu aria-label={"All styles, current style " + current}>
        <DropdownMenuTrigger
          variant="ghost"
          className="style-choices"
          data-align="start"
          data-featured={featured.includes(current)}
        >
          <span className="style-current">
            <Mark name={current} />
            {current}
          </span>
          <span className="style-all">All styles</span>
          <ChevronDown size={15} />
        </DropdownMenuTrigger>
        {styles.map((style) => (
          <DropdownMenuItem
            key={style}
            aria-current={current === style || undefined}
            onClick={() => select(style)}
          >
            <Mark name={style} />
            {style}
            {current === style && <Check size={14} className="selected-mark" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenu>
      <button
        type="button"
        className="style-shuffle"
        onClick={shuffle}
        aria-label="Shuffle style"
        title="Shuffle style"
      >
        <Shuffle size={16} />
      </button>
      <Link
        className="style-customize"
        href={
          "/create?framework=" +
          framework +
          "&preset=" +
          encodeURIComponent(encode(preset))
        }
        aria-label={"Customize " + current}
      >
        <SlidersHorizontal size={15} />
        Customize
      </Link>
    </div>
  )
}
