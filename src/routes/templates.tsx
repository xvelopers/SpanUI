import { createFileRoute } from "@tanstack/react-router"
import { useState, useRef, useEffect } from "react"
import { Download, ArrowUpRight } from "lucide-react"
import { Button } from "@spanui/react/button"
import { Badge } from "@spanui/react/badge"
import { pageHead } from "@/lib/head"
import styles from "@/styles/templates.module.css"

export const Route = createFileRoute("/templates")({
  head: () =>
    pageHead(
      "/templates",
      "Templates",
      "Preview and download the Bloom Studio Vue template with a dashboard, project editor and team management built with SpanUI."
    ),
  component: Templates,
})

const screens = [
  ["Dashboard", "dashboard"],
  ["Projects", "projects"],
  ["Project details", "projects/BLM-124"],
  ["Teams", "teams"],
]
const url = "/standalone/bloom-studio.html"

function Templates() {
  const [active, setActive] = useState(0)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [preview, setPreview] = useState(url + "#/dashboard")
  useEffect(() => {
    const element = frameRef.current!
    const frame = element.contentWindow!
    function sync() {
      const hash = frame.location.hash
      const index = screens.findIndex(([, path]) => hash === "#/" + path)
      const current =
        index < 0 && hash.startsWith("#/projects/") ? 2 : Math.max(0, index)
      setActive(current)
      setPreview(url + "#/" + (index < 0 ? screens[current][1] : hash.slice(2)))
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
  }, [])
  return (
    <div className={styles.page}>
      <header>
        <div>
          <div className={styles.meta}>
            Templates <Badge variant="secondary">Vue 3</Badge>
            <Badge variant="secondary">TypeScript</Badge>
          </div>
          <h1>Bloom Studio</h1>
          <p>
            Plan creative projects, track client feedback and organize teams in
            one workspace.
          </p>
        </div>
        <div className={styles.actions}>
          <a target="_blank" rel="noopener" href={preview}>
            Open preview <ArrowUpRight size={16} />
          </a>
          <a
            download="spanui-bloom-studio.zip"
            href="/standalone/bloom-studio.zip"
          >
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
        <iframe
          ref={frameRef}
          src={url + "#/dashboard"}
          title="Bloom Studio preview"
        />
      </div>
      <p>
        Includes editable SpanUI components, sample data and an offline preview.
        Extract the ZIP and open <code>preview.html</code>. Changes in the demo
        reset on reload.
      </p>
    </div>
  )
}
