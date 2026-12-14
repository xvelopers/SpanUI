import {
  createFileRoute,
  Link,
  useHydrated,
  useLocation,
} from "@tanstack/react-router"
import { useState, useRef, useEffect } from "react"
import { Download, ArrowUpRight, FileText, PanelsTopLeft } from "lucide-react"
import { Button } from "@spanui/react/button"
import { Badge } from "@spanui/react/badge"
import { pageHead } from "@/lib/head"
import styles from "@/styles/templates.module.css"

export const Route = createFileRoute("/templates")({
  head: () =>
    pageHead(
      "/templates",
      "Templates",
      "Preview and download Vue templates built with SpanUI, including the Bloom Studio dashboard and FoldPDF document workspace."
    ),
  component: Templates,
})

const templates = [
  {
    slug: "bloom-studio",
    name: "Bloom Studio",
    icon: PanelsTopLeft,
    description:
      "Plan creative projects, track client feedback and organize teams in one workspace.",
    screens: [
      ["Dashboard", "dashboard"],
      ["Projects", "projects"],
      ["Project details", "projects/BLM-124"],
      ["Teams", "teams"],
    ],
  },
  {
    slug: "fold-pdf",
    name: "FoldPDF",
    icon: FileText,
    description:
      "Preview local PDFs, draft documents and explore a responsive workspace with 15 tool screens.",
    screens: [
      ["Start", "home"],
      ["New document", "new"],
      ["Editor", "editor"],
      ["Settings", "settings"],
      ["Organize", "organize"],
      ["Merge", "merge"],
    ],
  },
]

function Templates() {
  const hash = useLocation({ select: (location) => location.hash })
  // URL fragments are unavailable when prerendering the gallery.
  const hydrated = useHydrated()
  const selected =
    templates.find((item) => hydrated && item.slug === hash) ?? templates[0]
  return (
    <div className={styles.page}>
      <nav className={styles.templates} aria-label="Choose a template">
        {templates.map(({ name, slug, icon: Icon }) => (
          <Link
            to="/templates"
            hash={slug}
            key={slug}
            data-selected={selected.slug === slug}
            activeOptions={{ includeHash: true }}
            resetScroll={false}
          >
            <Icon size={16} />
            {name}
          </Link>
        ))}
      </nav>
      <TemplatePreview key={selected.slug} template={selected} />
    </div>
  )
}

function TemplatePreview({
  template,
}: {
  template: (typeof templates)[number]
}) {
  const { slug, name, description, screens } = template
  const url = "/standalone/" + slug
  const initial = url + ".html#/" + screens[0][1]
  const [active, setActive] = useState(0)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [preview, setPreview] = useState(initial)
  useEffect(() => {
    const element = frameRef.current!
    const frame = element.contentWindow!
    function sync() {
      const path = frame.location.hash.slice(2)
      const index = screens.findIndex(([, id]) => id === path)
      const details = path.startsWith("projects/")
      setActive(details ? 2 : index)
      // Local files and drafts exist only in the current frame.
      const shareable =
        index >= 0 ||
        details ||
        (slug === "fold-pdf" && path && path !== "view")
      setPreview(shareable ? url + ".html#/" + path : initial)
    }
    function connect() {
      frame.addEventListener("hashchange", sync)
      sync()
    }
    element.addEventListener("load", connect)
    connect()
    return () => {
      element.removeEventListener("load", connect)
      frame.removeEventListener("hashchange", sync)
    }
  }, [initial, screens, slug, url])
  return (
    <>
      <header>
        <div>
          <div className={styles.meta}>
            Templates <Badge variant="secondary">Vue 3</Badge>
            <Badge variant="secondary">TypeScript</Badge>
          </div>
          <h1>{name}</h1>
          <p>{description}</p>
        </div>
        <div className={styles.actions}>
          <a target="_blank" rel="noopener" href={preview}>
            Open preview <ArrowUpRight size={16} />
          </a>
          <a download={"spanui-" + slug + ".zip"} href={url + ".zip"}>
            <Download size={16} />
            Download ZIP
          </a>
        </div>
      </header>
      <nav aria-label="Template screens">
        {screens.map(([label], i) => (
          <Button
            key={label}
            variant={i === active ? "secondary" : "ghost"}
            aria-pressed={i === active}
            onClick={() => {
              const frame = frameRef.current?.contentWindow
              if (frame) frame.location.hash = "/" + screens[i][1]
            }}
          >
            {label}
          </Button>
        ))}
      </nav>
      <div className={styles.preview}>
        <iframe ref={frameRef} src={initial} title={name + " preview"} />
      </div>
      <p>
        Includes editable SpanUI components and an offline preview. Extract the
        ZIP and open <code>preview.html</code>. Changes in the demo reset on
        reload or when switching templates.
        {slug === "fold-pdf" &&
          " PDF processing tools demonstrate the interface only."}
      </p>
    </>
  )
}
