import fs from "node:fs"
import { createRequire } from "node:module"
const require = createRequire(
  new URL("../package.json", import.meta.url)
)
import * as lucide from "../node_modules/lucide-react/dist/esm/lucide-react.js"
const tabler = require("@tabler/icons-react")
const registry = {}
const names = `PanelLeft PanelRight PanelLeftClose PanelLeftOpen PanelRightClose PanelRightOpen PanelTop Menu X Check Plus Minus ChevronLeft ChevronRight ChevronDown ChevronUp ChevronsLeft ChevronsRight ChevronsUpDown ArrowUp ArrowDown ArrowRight ArrowLeft ArrowUpRight ArrowUpDown CornerDownLeft Ellipsis EllipsisVertical GripVertical Grip Maximize2 Minimize2 Pin PinOff RotateCcw RotateCw RefreshCw Settings SlidersHorizontal Bell Calendar CalendarDays Clock Search CircleCheck CircleAlert CircleX CircleHelp Info TriangleAlert Layers House ChartBar Folder FolderOpen File FileText FileSearch FileCode FileWarning Users UserRound UserRoundX Inbox Mail Lock KeyRound Eye EyeOff Star Bookmark Copy Share Share2 Trash2 Pencil Download Upload Paperclip MessageSquare ListChecks List ListFilter ListTodo LayoutDashboard LayoutGrid Columns2 Table2 Sun Moon Bot AudioLines VolumeX Send LoaderCircle Database Globe TrendingUp TrendingDown ExternalLink Link LogOut Square SquareCheck SquarePlus Monitor Smartphone Tablet Image CreditCard Circle CirclePlus Filter Save Undo Redo Archive Sparkles CalendarPlus WrapText Smile Calculator FolderCode GitBranch Mic GalleryVerticalEnd SquareTerminal BookOpen Bold Italic Underline`
for (const name of names.split(" ")) {
  const nodes = lucide[name].render({}, null).props.iconNode
  registry[name + "Icon"] = {
    library: "lucide",
    nodes: nodes.map(([tag, { key, ...attrs }]) => [tag, attrs]),
  }
}
for (const name of "InnerShadowTop CirclePlusFilled Mail Dashboard ListDetails ChartBar Folder Users Database Report FileWord Dots Settings Help Search DotsVertical TrendingUp TrendingDown".split(
  " "
)) {
  const props = tabler["Icon" + name].render({}, null).props
  registry["Tabler" + name + "Icon"] = {
    library: "tabler",
    ...(props.fill === "currentColor" ? { filled: true } : {}),
    nodes: props.children
      .filter(Boolean)
      .map(({ type, props }) => [type, props]),
  }
}
const target = new URL("./icons/", import.meta.url)
fs.mkdirSync(target, { recursive: true })
fs.writeFileSync(
  new URL("registry.json", target),
  "{\n" +
    Object.entries(registry)
      .map(
        ([name, value]) =>
          "  " + JSON.stringify(name) + ": " + JSON.stringify(value)
      )
      .join(",\n") +
    "\n}\n"
)
for (const [pkg, name] of [
  ["lucide-react", "lucide"],
  ["@tabler/icons-react", "tabler"],
])
  fs.copyFileSync(
    new URL("../node_modules/" + pkg + "/LICENSE", import.meta.url),
    new URL(name + "-LICENSE", target)
  )
