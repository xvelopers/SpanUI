import { createFileRoute } from "@tanstack/react-router"
import { useState, useRef, useEffect, type ComponentProps } from "react"
import { Download, ArrowUpRight } from "lucide-react"
import { Button } from "@spanui/react/button"
import { Badge } from "@spanui/react/badge"
import { pageHead } from "@/lib/head"
import { frameworkIds, frameworks } from "@spanui/frameworks"
import { useFramework } from "@/components/framework-provider"
import logos from "@/components/spanui-framework-switcher.module.css"
import styles from "@/styles/templates.module.css"

export const Route = createFileRoute("/templates")({
  head: () =>
    pageHead(
      "/templates",
      "Templates",
      "Preview and download the Bloom Studio dashboard and FoldPDF workspace in React, Vue, Svelte, Angular and HTML."
    ),
  component: Templates,
})

const templates = [
  {
    slug: "bloom-studio",
    name: "Bloom Studio",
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
  return (
    <div className={styles.page}>
      <h1 className="visually-hidden">Templates</h1>
      {templates.map((template) => (
        <TemplatePreview key={template.slug} template={template} />
      ))}
    </div>
  )
}

// Set the source once per framework. Updating it during in-app navigation
// would reset local documents when the shareable link points to Start.
function PreviewFrame({ src, ...props }: ComponentProps<"iframe">) {
  const [initial] = useState(src)
  return <iframe {...props} src={initial} />
}

function TemplatePreview({
  template,
}: {
  template: (typeof templates)[number]
}) {
  const { slug, name, description, screens } = template
  const { framework, selectFramework } = useFramework()
  const { label, version } = frameworks[framework]
  const url =
    "/standalone/" + (framework === "vue" ? "" : framework + "-") + slug
  const [path, setPath] = useState(screens[0][1])
  const preview = url + ".html#/" + path
  const [active, setActive] = useState(0)
  const frameRef = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const element = frameRef.current!
    const frame = element.contentWindow!
    function sync() {
      const path = frame.location.hash.slice(2)
      if (!path) return
      const index = screens.findIndex(([, id]) => id === path)
      const details = path.startsWith("projects/")
      setActive(details ? 2 : index)
      // Local files and drafts exist only in the current frame.
      const shareable = slug !== "fold-pdf" || path !== "view"
      setPath(shareable ? path : screens[0][1])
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
  }, [screens, slug, url])
  return (
    <section
      id={slug}
      className={styles.template}
      aria-labelledby={slug + "-title"}
    >
      <header>
        <div>
          <div className={styles.meta}>
            Templates{" "}
            <Badge variant="secondary">
              {label} {version}
            </Badge>
            <Badge variant="secondary">
              {framework === "html" ? "JavaScript" : "TypeScript"}
            </Badge>
          </div>
          <h2 id={slug + "-title"}>{name}</h2>
          <p>{description}</p>
        </div>
        <div className={styles.actions}>
          <a
            target="_blank"
            rel="noopener"
            href={preview}
            aria-label={"Open preview for " + name}
          >
            Open preview <ArrowUpRight size={16} />
          </a>
          <a
            download={"spanui-" + slug + "-" + framework + ".zip"}
            href={url + ".zip"}
            aria-label={"Download ZIP for " + name}
          >
            <Download size={16} />
            Download ZIP
          </a>
        </div>
      </header>
      <div
        role="group"
        aria-label={name + " framework"}
        className={styles.versions}
      >
        {frameworkIds.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={framework === id}
            onClick={() => selectFramework(id)}
          >
            <span aria-hidden className={logos.logo} data-framework={id} />
            {frameworks[id].label}
          </button>
        ))}
      </div>
      <nav aria-label={name + " screens"}>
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
        <PreviewFrame
          key={framework}
          ref={frameRef}
          src={preview}
          title={name + " preview"}
        />
      </div>
      <p>
        Includes the {label} app and an offline preview.{" "}
        {framework !== "vue" &&
          "Shared screens use bundled Vue components with editable source. "}{" "}
        Extract the ZIP and open <code>preview.html</code>. Demo changes reset
        on reload or framework change.
        {slug === "fold-pdf" &&
          " PDF processing tools demonstrate the interface only."}
      </p>
    </section>
  )
}
