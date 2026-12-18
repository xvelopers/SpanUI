import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { createPortal } from "react-dom"
import { Badge } from "@spanui/react/badge"
import { Button } from "@spanui/react/button"
import { Card } from "@spanui/react/card"
import { Input } from "@spanui/react/input"
import { Progress } from "@spanui/react/progress"
import { Switch } from "@spanui/react/switch"
import { ArrowUpRight, Check, ChevronsUpDown, Search, X } from "lucide-react"
import type { Framework } from "@spanui/frameworks"
import {
  changeStyle,
  initial,
  previewCSS,
  styleRegistry,
  styles,
  type Preset,
} from "@/lib/create-theme"

type PickerProps = {
  preset: Preset
  change: (next: Preset) => void
}

// Keep the interactive link or button outside the inert preview.
function Thumbnail({ id, style }: { id: string; style: Preset["style"] }) {
  return (
    <div
      id={id}
      className="cr-thumb"
      data-style={style}
      aria-hidden="true"
      inert
    >
      <Card>
        <header>
          <h2>Storage</h2>
          <span data-slot="card-action">
            <Badge>Pro</Badge>
          </span>
        </header>
        <div className="cr-quota">
          <span>
            <strong>6</strong> of 10 GB used
          </span>
          <Progress value={60} />
        </div>
        <div className="cr-line">
          <Button>+ 1 GB</Button>
          <span className="cr-line">
            Sync <Switch checked readOnly />
          </span>
        </div>
      </Card>
    </div>
  )
}

function styleUrl(style: Preset["style"], framework: Framework) {
  return (
    "/create?framework=" + framework + "&preset=" + encodeURIComponent(style)
  )
}

export function StyleLink({
  style,
  framework,
  id,
}: {
  style: Preset["style"]
  framework: Framework
  id: string
}) {
  return (
    <div className="cr-style-tile">
      <style>{previewCSS(changeStyle(initial, style), "#" + id)}</style>
      <Thumbnail id={id} style={style} />
      <a className="cr-style-select" href={styleUrl(style, framework)}>
        {style}
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>
  )
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const grid = event.currentTarget
  const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length
  const items = Array.from(
    grid.querySelectorAll<HTMLElement>(".cr-style-select")
  )
  const index = items.indexOf(event.target as HTMLElement)
  if (index < 0) return
  const moves: Record<string, number> = {
    ArrowLeft: index - 1,
    ArrowRight: index + 1,
    ArrowUp: index - columns,
    ArrowDown: index + columns,
    Home: 0,
    End: items.length - 1,
  }
  if (!(event.key in moves)) return
  event.preventDefault()
  items[moves[event.key]]?.focus()
}

export function StyleGallery(
  props: (PickerProps | { framework: Framework }) & { close: () => void }
) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState("")
  const term = query.trim().toLowerCase()
  const matches = styles.filter((style) =>
    [style, styleRegistry[style].keywords].some((value) =>
      value?.toLowerCase().includes(term)
    )
  )
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    panel
      .querySelector('[aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest" })
  }, [])
  return createPortal(
    <dialog
      ref={dialog}
      className="cr-style-gallery"
      data-not-typeset
      aria-labelledby="cr-style-title"
      onClose={props.close}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close()
      }}
    >
      <div className="cr-style-toolbar">
        <h2 id="cr-style-title" tabIndex={-1}>
          Choose a style
        </h2>
        <div className="cr-style-search">
          <Search size={16} aria-hidden="true" />
          <Input
            type="search"
            placeholder="Search styles"
            aria-label="Search styles"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </Button>
      </div>
      <div className="cr-styles" onKeyDown={moveFocus}>
        {matches.length === 0 && <p role="status">No matching styles</p>}
        {matches.map((style) => {
          const id = "cr-sample-" + style.replaceAll(" ", "-")
          if ("framework" in props)
            return (
              <StyleLink
                key={style}
                id={id}
                style={style}
                framework={props.framework}
              />
            )
          const { preset, change } = props
          const selected = preset.style === style
          const next = selected ? preset : changeStyle(preset, style)
          return (
            <div className="cr-style-tile" key={style}>
              <style>{previewCSS(next, "#" + id)}</style>
              <Thumbnail id={id} style={style} />
              <button
                type="button"
                className="cr-style-select"
                aria-pressed={selected}
                onClick={() => {
                  if (!selected) change(next)
                  dialog.current?.close()
                }}
              >
                {style}
                {selected && <Check size={16} aria-hidden="true" />}
              </button>
            </div>
          )
        })}
      </div>
    </dialog>,
    document.body
  )
}

export function StylePicker({ preset, change }: PickerProps) {
  const [open, setOpen] = useState(false)
  return (
    <div className="cr-style-picker">
      <div className="cr-style-tile">
        <Thumbnail id="cr-current-style" style={preset.style} />
        <button
          type="button"
          className="cr-style-select"
          aria-haspopup="dialog"
          aria-label={"Choose style, current style " + preset.style}
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true })
            setOpen(true)
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
            event.preventDefault()
            const offset = event.key === "ArrowRight" ? 1 : -1
            const index =
              (styles.indexOf(preset.style) + offset + styles.length) %
              styles.length
            change(changeStyle(preset, styles[index]))
          }}
        >
          <span>
            <small>Style</small>
            {preset.style}
          </span>
          <ChevronsUpDown size={16} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <StyleGallery
          preset={preset}
          change={change}
          close={() => setOpen(false)}
        />
      )}
    </div>
  )
}
