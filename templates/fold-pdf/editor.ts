import {
  MousePointer2,
  Hand,
  Move,
  Type,
  TextCursorInput,
  Highlighter,
  Underline,
  Strikethrough,
  Waves,
  MessageSquare,
  Pencil,
  Check,
  Link2,
  Square,
  Circle,
  Minus,
  ArrowUpRight,
  Pentagon,
  Waypoints,
  Cloud,
  MessageSquareQuote,
  Ruler,
  Route,
  Scaling,
  PaintBucket,
  Eraser,
  SquareSlash,
  Image,
  FormInput,
  Signature,
  Stamp,
} from "@lucide/vue"

function tool(name: string, icon: typeof Type, key = "") {
  return { name, icon, key }
}
export const groups = [
  {
    name: "Basic",
    items: [
      tool("Read", MousePointer2, "V"),
      tool("Pan", Hand),
      tool("Move / select", Move, "M"),
    ],
  },
  {
    name: "Text",
    items: [
      tool("Add text", Type, "T"),
      tool("Edit text", TextCursorInput, "E"),
    ],
  },
  {
    name: "Markup",
    items: [
      tool("Highlight", Highlighter, "H"),
      tool("Underline text", Underline, "U"),
      tool("Strike through text", Strikethrough, "S"),
      tool("Squiggly underline", Waves),
      tool("Comment", MessageSquare, "C"),
      tool("Draw freehand", Pencil, "D"),
      tool("Check / cross", Check, "Y"),
      tool("Link", Link2, "N"),
    ],
  },
  {
    name: "Shapes",
    items: [
      tool("Rectangle", Square, "R"),
      tool("Ellipse", Circle, "O"),
      tool("Line", Minus, "L"),
      tool("Arrow", ArrowUpRight, "A"),
      tool("Polygon", Pentagon, "P"),
      tool("Polyline", Waypoints),
      tool("Cloud", Cloud),
      tool("Callout", MessageSquareQuote, "K"),
    ],
  },
  {
    name: "Measure",
    items: [
      tool("Distance", Ruler),
      tool("Perimeter", Route),
      tool("Area", Scaling),
    ],
  },
  {
    name: "Cleanup",
    items: [
      tool("Whiteout", PaintBucket, "W"),
      tool("Eraser", Eraser),
      tool("Redact", SquareSlash, "X"),
    ],
  },
  {
    name: "Insert",
    items: [
      tool("Image", Image),
      tool("Form builder", FormInput),
      tool("Signature", Signature),
      ...[
        "APPROVED",
        "NOT APPROVED",
        "DRAFT",
        "FINAL",
        "CONFIDENTIAL",
        "VOID",
        "FOR REVIEW",
        "RECEIVED",
        "REVIEWED",
      ].map((name) => tool(name + " stamp", Stamp)),
    ],
  },
]
export const basic = groups[0].items
export const editorTools = groups.flatMap((g) => g.items)
export const inks = [
  "#e11d48",
  "#1d4ed8",
  "#047857",
  "#111111",
  "#f59e0b",
  "#7c3aed",
]
export const highlights = [
  "#facc15",
  "#a7f3d0",
  "#bfdbfe",
  "#fbcfe8",
  "#fed7aa",
  "#ddd6fe",
]
export function newStyle() {
  return {
    ink: inks[0],
    highlight: highlights[0],
    fill: "#fda4af",
    filled: false,
    width: 2,
    check: "Check",
    mode: "Text",
    font: "Helvetica",
    size: 14,
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    align: "left",
    textColor: "#111111",
    scope: "Line",
    scale: 1,
    unit: "pt",
    image: "",
  }
}
export type Options = ReturnType<typeof newStyle>
export type Point = { x: number; y: number }
export type Mark = {
  page: number
  kind: string
  points: Point[]
  style: Options
  text: string
}
