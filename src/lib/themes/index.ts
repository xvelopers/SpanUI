import { keys, type ThemeOptions } from "./tokens.ts"
import { Default } from "./styles/default.ts"
import { Minimal } from "./styles/minimal.ts"
import { Rounded } from "./styles/rounded.ts"
import { Compact } from "./styles/compact.ts"
import { Terminal } from "./styles/terminal.ts"
import { Sketch } from "./styles/sketch.ts"
import { Brutalist } from "./styles/brutalist.ts"
import { Editorial } from "./styles/editorial.ts"
import { Adventure } from "./styles/adventure.ts"
import { Fantasy } from "./styles/fantasy.ts"
import { Racing } from "./styles/racing.ts"
import { Risograph } from "./styles/risograph.ts"
import { Bauhaus } from "./styles/bauhaus.ts"
import { Comic } from "./styles/comic.ts"
import { Pixel } from "./styles/pixel.ts"
import { Origami } from "./styles/origami.ts"
import { Studio } from "./styles/studio.ts"
import { Aqua } from "./styles/aqua.ts"
import { Ticket } from "./styles/ticket.ts"
import { Woodland } from "./styles/woodland.ts"
import { Hologram } from "./styles/hologram.ts"
import { Gummy } from "./styles/gummy.ts"
import { Leather } from "./styles/leather.ts"
import { LiquidGlass } from "./styles/liquid-glass.ts"
import { Toolfolk } from "./styles/toolfolk.ts"
import { Breeze } from "./styles/breeze.ts"

// Registry keys are the public names in saved links. Order also controls the picker.
export const styleRegistry = {
  Default,
  Minimal,
  Rounded,
  Compact,
  Terminal,
  Sketch,
  Brutalist,
  Editorial,
  Adventure,
  Fantasy,
  Racing,
  Risograph,
  Bauhaus,
  Comic,
  Pixel,
  Origami,
  Studio,
  Aqua,
  Ticket,
  Woodland,
  Hologram,
  Gummy,
  Leather,
  "Liquid Glass": LiquidGlass,
  Toolfolk,
  Breeze,
}
export const styles = keys(styleRegistry)
export type Preset = ThemeOptions & { style: keyof typeof styleRegistry }
