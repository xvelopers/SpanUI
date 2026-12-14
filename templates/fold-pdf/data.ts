import {
  LayoutGrid,
  Combine,
  FileImage,
  FilePlus2,
  Scissors,
  Minimize2,
  Stamp,
  PanelTop,
  Crop,
  FileOutput,
  RotateCw,
  ListOrdered,
  LockOpen,
  Columns2,
  ClipboardCheck,
  FileText,
  FolderOpen,
  FilePlus,
} from "@lucide/vue"

export const start = [
  { id: "open", name: "Open a PDF…", icon: FileText },
  { id: "folder", name: "Open a folder of PDFs…", icon: FolderOpen },
  { id: "new", name: "Create a blank PDF", icon: FilePlus },
]

export const tools = [
  {
    id: "organize",
    name: "Organize",
    icon: LayoutGrid,
    color: "#925aff",
    hint: "Move, rotate, add or remove pages",
  },
  {
    id: "merge",
    name: "Merge",
    icon: Combine,
    color: "#4185ff",
    hint: "Join several PDFs into one file",
  },
  {
    id: "images",
    name: "Images to PDF",
    icon: FileImage,
    color: "#ff3b64",
    hint: "Build a PDF from JPEG or PNG files",
  },
  {
    id: "text",
    name: "Word / text to PDF",
    icon: FilePlus2,
    color: "#ff7500",
    hint: "Start with a Word document or plain text",
  },
  {
    id: "split",
    name: "Split & extract",
    icon: Scissors,
    color: "#00a078",
    hint: "Save a selection as a separate document",
  },
  {
    id: "compress",
    name: "Compress",
    icon: Minimize2,
    color: "#4179ee",
    hint: "Reduce the size of embedded images",
  },
  {
    id: "watermark",
    name: "Watermark",
    icon: Stamp,
    color: "#925aff",
    hint: "Mark a draft with text or an image",
  },
  {
    id: "headers",
    name: "Headers & footers",
    icon: PanelTop,
    color: "#ed6f10",
    hint: "Repeat a title or date across pages",
  },
  {
    id: "crop",
    name: "Crop",
    icon: Crop,
    color: "#00a078",
    hint: "Trim margins and adjust the page area",
  },
  {
    id: "export",
    name: "Export",
    icon: FileOutput,
    color: "#ff3b64",
    hint: "Choose an image or text format",
  },
  {
    id: "rotate",
    name: "Rotate pages",
    icon: RotateCw,
    color: "#4185ff",
    hint: "Correct the orientation of a scan",
  },
  {
    id: "numbers",
    name: "Page numbers",
    icon: ListOrdered,
    color: "#ed6f10",
    hint: "Set a starting number and position",
  },
  {
    id: "unlock",
    name: "Unlock PDF",
    icon: LockOpen,
    color: "#00a078",
    hint: "Open a protected file with its password",
  },
  {
    id: "compare",
    name: "Compare",
    icon: Columns2,
    color: "#925aff",
    hint: "Review two versions side by side",
  },
  {
    id: "check",
    name: "PDF/A check",
    icon: ClipboardCheck,
    color: "#4185ff",
    hint: "Check a document before archiving",
  },
]
export type Tool = (typeof tools)[number]
type EditorSnapshot = { marks: import("./editor").Mark[]; pages: string[] }
export type Draft = {
  name: string
  ratio: number
  pages: string[]
  width?: number
  marks?: import("./editor").Mark[]
  textStyle?: import("./editor").Options
  history?: { past: EditorSnapshot[]; future: EditorSnapshot[] }
}
