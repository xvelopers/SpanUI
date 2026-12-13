import * as React from "react"
import { Button } from "@pureui/react/button"
import { Input } from "@pureui/react/input"
import { CheckIcon, CopyIcon, SearchIcon } from "@pureui/react/icons"
import styles from "./pureui-icons.module.css"

type Glyph = {
  library: "lucide" | "tabler"
  filled?: boolean
  nodes: [string, Record<string, string>][]
}
type Catalog = {
  registry: Record<string, Glyph>
  licenses: Record<string, string>
}
function GlyphPreview({ glyph }: { glyph: Glyph }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      stroke={glyph.filled ? "none" : "currentColor"}
      strokeWidth="2"
      fill={glyph.filled ? "currentColor" : "none"}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {glyph.nodes.map(([tag, props], key) =>
        React.createElement(tag, { ...props, key })
      )}
    </svg>
  )
}

export function IconBrowser() {
  const [data, setData] = React.useState<Catalog>()
  const [error, setError] = React.useState(false)
  const [query, search] = React.useState("")
  const [library, filter] = React.useState("all")
  const [selected, select] = React.useState("PanelLeftIcon")
  const [status, report] = React.useState("")
  const preview = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const controller = new AbortController()
    fetch("/standalone/icons.json", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw Error()
        return response.json()
      })
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [])
  if (error)
    return (
      <p role="alert">
        Could not load the icon catalog. Reload the page to try again.
      </p>
    )
  if (!data) return <p role="status">Loading icons…</p>
  const entries = Object.entries(data.registry).filter(
    ([name, item]) =>
      (library === "all" || library === item.library) &&
      name.toLowerCase().includes(query.toLowerCase().replace(/[\s_-]/g, ""))
  )
  const name = entries.some(([key]) => key === selected)
    ? selected
    : entries[0]?.[0]
  const item = data.registry[name]
  const code = "import { " + name + ' } from "./icons"'
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      report(label + " copied")
    } catch {
      report(
        "Clipboard access failed. Allow copying in your browser and retry."
      )
    }
  }
  return (
    <div data-not-typeset className={styles.catalog}>
      <div className={styles.controls}>
        <div className={styles.search}>
          <SearchIcon />
          <Input
            type="search"
            aria-label="Search icons"
            placeholder="Search icons…"
            value={query}
            onChange={(e) => {
              search(e.target.value)
              report("")
            }}
          />
        </div>
        <div className={styles.filters} role="group" aria-label="Icon library">
          {["All", "Lucide", "Tabler"].map((label) => (
            <Button
              key={label}
              size="sm"
              variant={library === label.toLowerCase() ? "secondary" : "ghost"}
              aria-pressed={library === label.toLowerCase()}
              onClick={() => {
                filter(label.toLowerCase())
                report("")
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      {item ? (
        <>
          <div className={styles.detail}>
            <div className={styles.identity}>
              <div ref={preview} className={styles.preview}>
                <GlyphPreview glyph={item} />
              </div>
              <div>
                <strong>{name}</strong>
                <div className={styles.meta}>
                  {item.library === "lucide" ? "Lucide" : "Tabler"} · 24 × 24
                  viewBox
                </div>
              </div>
            </div>
            <div className={styles.actions}>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copy(code, "Import")}
              >
                {status === "Import copied" ? <CheckIcon /> : <CopyIcon />}Copy
                import
              </Button>
              <Button
                size="sm"
                onClick={() =>
                  copy(
                    "<!-- " +
                      data.licenses[item.library] +
                      " -->\n" +
                      preview.current!.querySelector("svg")!.outerHTML,
                    "SVG"
                  )
                }
              >
                {status === "SVG copied" ? <CheckIcon /> : <CopyIcon />}Copy SVG
              </Button>
            </div>
          </div>
          <div className={styles.caption}>
            <span>
              {entries.length} {entries.length === 1 ? "icon" : "icons"}
            </span>
            <span role="status">{status}</span>
          </div>
          <div className={styles.grid}>
            {entries.map(([key, glyph]) => (
              <button
                type="button"
                key={key}
                aria-label={key}
                title={key}
                aria-pressed={name === key}
                onClick={() => {
                  select(key)
                  report("")
                }}
              >
                <GlyphPreview glyph={glyph} />
                <span>{key.replace(/^Tabler/, "").replace(/Icon$/, "")}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <p role="status">No matching icons. Try a different name or library.</p>
      )}
    </div>
  )
}
