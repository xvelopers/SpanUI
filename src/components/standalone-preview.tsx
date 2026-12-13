import * as React from "react"
import Link from "@/components/site-link"
import { Button } from "@spanui/react/button"
import { ButtonGroup } from "@spanui/react/button-group"
import { DropdownMenu } from "@spanui/react/dropdown-menu"
import { DropdownMenuItem } from "@spanui/react/dropdown-menu-item"
import { DropdownMenuTrigger } from "@spanui/react/dropdown-menu-trigger"
import { Sonner } from "@spanui/react/sonner"
import {
  IconArrowUpRight,
  IconCheck,
  IconChevronDown,
  IconCopy,
  IconDownload,
  IconFile,
  IconFiles,
} from "@tabler/icons-react"

import { copyToClipboard } from "./copy-button"

// Keep examples isolated, but share one viewport-level notification stack.
// Only the same-origin Sonner demos forward events to this page.
function useSonnerPreview(
  frame: React.RefObject<HTMLIFrameElement | null>,
  enabled: boolean
) {
  React.useEffect(() => {
    const node = frame.current
    if (!enabled || !node) return
    const events = ["spanui:notify", "spanui:dismiss", "spanui:settle"]
    let cleanup: (() => void) | undefined
    function connect() {
      cleanup?.()
      const source = node?.contentWindow
      if (!source || !node?.contentDocument) return
      function forward(event: Event) {
        event.stopImmediatePropagation()
        const detail = (event as CustomEvent).detail
        const root =
          node?.contentDocument?.querySelector<HTMLElement>(".ui-sonner")
        document.dispatchEvent(
          new CustomEvent(event.type, {
            detail:
              event.type === "spanui:dismiss"
                ? detail
                : {
                    ...detail,
                    position:
                      detail.position ??
                      root?.querySelector<HTMLElement>(
                        "[data-default-position]"
                      )?.dataset.defaultPosition,
                    dir:
                      root?.closest("[dir]")?.getAttribute("dir") ?? undefined,
                  },
          })
        )
      }
      for (const type of events) source.addEventListener(type, forward, true)
      cleanup = () => {
        for (const type of events)
          source.removeEventListener(type, forward, true)
      }
    }
    connect()
    node.addEventListener("load", connect)
    return () => {
      node.removeEventListener("load", connect)
      cleanup?.()
    }
  }, [enabled, frame])
}

// Keep the initial preview space stable while allowing text to wrap on mobile.
// Native dialogs and menus must also fit inside the iframe's own viewport.
function usePreviewSize(enabled = true) {
  const frame = React.useRef<HTMLIFrameElement>(null)
  React.useEffect(() => {
    const node = frame.current
    if (!node || !enabled) return
    let dispose: (() => void) | undefined
    function connect() {
      dispose?.()
      const doc = node?.contentDocument
      const app = doc?.getElementById("app")
      if (!node || !doc || !app) return
      const iframe = node
      function fit() {
        if (!app || !doc) return
        const content = app.firstElementChild
        if (!content) return
        const style = getComputedStyle(app)
        const height =
          content.getBoundingClientRect().height +
          parseFloat(style.paddingTop) +
          parseFloat(style.paddingBottom)
        const dialog = doc.querySelector("dialog[open]")
        const popup = doc.querySelector<HTMLElement>(":popover-open")
        const overlay = dialog?.matches(".ui-drawer-panel")
          ? 640
          : dialog
            ? 400
            : popup
              ? Math.min(540, popup.scrollHeight + 32)
              : 0
        const trigger = popup?.matches("[data-calendar]")
          ? popup.closest(".ui-date-picker")?.querySelector("[data-trigger]")
          : null
        // Keep the trigger centered in the original preview as the frame grows.
        const pickerHeight =
          trigger && popup
            ? trigger.getBoundingClientRect().bottom + popup.scrollHeight + 20
            : 0
        const min = Math.ceil(Math.max(height, overlay, pickerHeight)) + "px"
        if (iframe.style.minHeight !== min) iframe.style.minHeight = min
      }
      const resize = new ResizeObserver(fit)
      const observe = () => {
        resize.disconnect()
        if (app.firstElementChild) resize.observe(app.firstElementChild)
        const calendar = app.querySelector(".ui-date-picker [data-calendar]")
        if (calendar) {
          app.style.minHeight = iframe.style.height
          resize.observe(calendar)
        }
        fit()
      }
      const children = new MutationObserver(observe)
      children.observe(app, { childList: true })
      doc.addEventListener("toggle", fit, true)
      doc.addEventListener("close", fit, true)
      observe()
      dispose = () => {
        children.disconnect()
        resize.disconnect()
        doc.removeEventListener("toggle", fit, true)
        doc.removeEventListener("close", fit, true)
        iframe.style.minHeight = ""
      }
    }
    connect()
    node.addEventListener("load", connect)
    return () => {
      node.removeEventListener("load", connect)
      dispose?.()
    }
  }, [enabled])
  return frame
}

export function CopySource(
  props:
    | { source: string | (() => Promise<string>); label: string }
    | { path: string; code?: string }
) {
  const split = "path" in props
  const label = split ? "Copy standalone" : props.label
  const [feedback, setFeedback] = React.useState("")
  React.useEffect(() => {
    if (!feedback) return
    const handle = window.setTimeout(() => setFeedback(""), 2000)
    return () => window.clearTimeout(handle)
  }, [feedback])

  async function copy(modular = false) {
    try {
      let value = split ? (modular ? props.code : undefined) : props.source
      if (typeof value === "function") {
        const source = value()
        // Start the clipboard operation during the click. WebKit may discard
        // user activation if the network request completes first.
        if (
          typeof ClipboardItem !== "undefined" &&
          navigator.clipboard?.write
        ) {
          const item = new ClipboardItem({
            "text/plain": source.then(
              (text) => new Blob([text], { type: "text/plain" })
            ),
          })
          try {
            await navigator.clipboard.write([item])
            setFeedback("Copied")
            return
          } catch {
            // Fall back to the site's text and legacy clipboard helpers.
          }
        }
        value = await source
      }
      if (split && value === undefined) {
        const response = await fetch(
          props.path + (modular ? ".txt" : "-standalone.txt")
        )
        if (
          !response.ok ||
          response.headers.get("content-type")?.includes("text/html")
        ) {
          throw Error("Source unavailable")
        }
        value = await response.text()
      }
      if (!value || !(await copyToClipboard(value)))
        throw Error("Copy failed")
      setFeedback(modular ? "Copied modular" : "Copied")
    } catch {
      setFeedback("Copy failed")
    }
  }

  const primary = (
    <Button
      variant="outline"
      size="sm"
      onClick={() => copy()}
      aria-label={label}
    >
      {feedback && feedback !== "Copy failed" ? <IconCheck /> : <IconCopy />}
      <span className="grid">
        <span
          className={"col-start-1 row-start-1" + (feedback ? " invisible" : "")}
        >
          {label}
        </span>
        <span className="col-start-1 row-start-1" aria-live="polite">
          {feedback}
        </span>
      </span>
    </Button>
  )
  if (!split) return primary

  return (
    <ButtonGroup aria-label="Copy source" data-align="end">
      {primary}
      <DropdownMenu>
        <DropdownMenuTrigger size="icon-sm" aria-label="Copy options">
          <IconChevronDown aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuItem onClick={() => copy()}>
          <IconFile size={16} aria-hidden /> Copy standalone
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => copy(true)}>
          <IconFiles size={16} aria-hidden /> Copy modular
        </DropdownMenuItem>
      </DropdownMenu>
    </ButtonGroup>
  )
}

export function ExportActions({
  path,
  code,
  className = "",
  downloadLabel,
}: {
  path: string
  code?: string
  className?: string
  downloadLabel?: string
}) {
  return (
    <div
      data-not-typeset
      className={"flex flex-wrap items-center gap-2 " + className}
    >
      <CopySource path={path} code={code} />
      <a
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        href={path + ".zip"}
        aria-label={downloadLabel}
        title={downloadLabel}
        download
      >
        <IconDownload className="size-4" aria-hidden />{" "}
        <span>Download ZIP</span>
      </a>
    </div>
  )
}

export function StandaloneExample({
  title,
  code,
  height,
  src,
}: {
  title: string
  code: string
  height: number
  src: string
}) {
  const [showCode, setShowCode] = React.useState(false)
  const frame = usePreviewSize()
  useSonnerPreview(frame, /\/(react|vue)-sonner--/.test(src))
  return (
    <section
      data-not-typeset
      data-slot="standalone-example"
      aria-label={title}
      className="mt-4 mb-8 overflow-hidden rounded-2xl border [color-scheme:light] dark:[color-scheme:dark]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
        <div className="flex gap-1">
          {["Preview", "Code"].map((item, i) => (
            <button
              type="button"
              key={item}
              aria-pressed={showCode === (i === 1)}
              onClick={() => setShowCode(i === 1)}
              className="rounded-lg px-2.5 py-1 text-sm font-medium text-muted-foreground hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
            >
              {item}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={"Open " + title + " in a new tab"}
            className="hidden text-muted-foreground hover:text-foreground sm:block"
          >
            <IconArrowUpRight className="size-4" />
          </a>
          <ExportActions code={code} path={src.slice(0, -5)} />
        </div>
      </div>
      <iframe
        ref={frame}
        title={title + " example"}
        loading="lazy"
        src={src}
        style={{ height }}
        className={showCode ? "hidden" : "block w-full border-0"}
      />
      {showCode && (
        <pre
          style={{ height }}
          className="m-0 overflow-auto bg-code p-4 text-[13px] leading-6"
        >
          <code>
            {code.replace(
              /data:image\/(avif|jpeg|png);base64,[A-Za-z0-9+/=]+/g,
              "data:image/$1;base64,…"
            )}
          </code>
        </pre>
      )}
    </section>
  )
}

// Allow the full example to fit without an inner scrollbar.
const previewHeights: Record<string, number> = {
  "multi-select": 464,
  combobox: 400,
  "range-calendar": 416,
  sonner: 288,
  accordion: 300,
  "alert-dialog": 224,
  "button-group": 336,
  attachment: 488,
  bubble: 549,
  calendar: 384,
  card: 480,
  carousel: 512,
  checkbox: 320,
  "code-block": 436,
  command: 392,
  "data-table": 451,
  direction: 437,
  empty: 384,
  field: 850,
  "hover-card": 320,
  "input-group": 416,
  marker: 352,
  message: 550,
  "message-scroller": 720,
  "navigation-menu": 384,
  questionnaire: 560,
  resizable: 320,
  "scroll-area": 384,
  table: 480,
  tabs: 384,
  trace: 516,
  chart: 437,
  sidebar: 400,
  typography: 600,
}

function withPalette(code: string, framework: string, theme: string) {
  if (!theme) return code
  // Only match the component's own top-level CSS. Bundled dependencies
  // declare their styles inside indented closures. Small parts use JSX.
  const start =
    framework === "vue"
      ? /<style>\r?\n/
      : /^const css = .*?`\r?\n|<style\b[^>]*>\{\x60/m
  const match = start.exec(code)
  if (!match) throw Error("Component stylesheet unavailable")
  const offset = match.index + match[0].length
  return code.slice(0, offset) + theme + code.slice(offset)
}

export function StandalonePreview({
  name,
  framework,
  file,
  code,
  heading,
  theme = "",
}: {
  name: string
  framework: string
  file: string
  code?: string
  heading?: string
  theme?: string
}) {
  const section = React.useRef<HTMLElement>(null)
  const [mounted, setMounted] = React.useState(code !== undefined)
  React.useEffect(() => {
    if (mounted || !section.current) return
    // Keep an interacted preview alive when the user scrolls away.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMounted(true)
      },
      { rootMargin: "480px" }
    )
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [mounted])
  const frame = usePreviewSize(!heading)
  useSonnerPreview(frame, mounted && name === "sonner")
  const applyTheme = React.useCallback(() => {
    const doc = frame.current?.contentDocument
    if (!doc?.head) return
    const existing = doc.getElementById("preview-theme")
    if (!theme) {
      existing?.remove()
      return
    }
    const style = existing ?? doc.createElement("style")
    style.id = "preview-theme"
    style.textContent = theme
    if (!existing) doc.head.appendChild(style)
  }, [theme, frame])
  React.useEffect(applyTheme, [applyTheme])
  const path = "/standalone/" + framework + "-" + name
  async function loadSource() {
    const response = await fetch(path + ".txt")
    if (
      !response.ok ||
      response.headers.get("content-type")?.includes("text/html")
    )
      throw Error("Source unavailable")
    const text = await response.text()
    if (!text.trim()) throw Error("Source unavailable")
    return withPalette(text, framework, theme)
  }
  return (
    <section
      ref={section}
      data-component={name}
      data-not-typeset
      data-slot="standalone-preview"
      className={
        "[color-scheme:light] dark:[color-scheme:dark] " +
        (heading
          ? "flex flex-col overflow-hidden rounded-2xl border"
          : "mt-4 mb-12 overflow-hidden rounded-2xl border")
      }
    >
      {name === "sonner" && (
        <div style={{ display: "contents" }}>
          {theme && <style>{theme}</style>}
          <Sonner />
        </div>
      )}
      {heading && (
        <h2 className="px-4 pt-3">
          <Link
            href={"/docs/components/" + framework + "/" + name}
            className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
          >
            {heading}
            <IconArrowUpRight
              className="size-4 text-muted-foreground"
              aria-hidden
            />
          </Link>
        </h2>
      )}
      {heading ? (
        <div
          className="relative grow"
          style={{
            height: [
              "select",
              "native-select",
              "date-picker",
              "calendar",
              "dropdown-menu",
              "dialog",
              "sheet",
              "drawer",
            ].includes(name)
              ? 384
              : Math.min(384, previewHeights[name] ?? 192),
          }}
        >
          {mounted && (
            <iframe
              ref={frame}
              onLoad={applyTheme}
              title={framework + " " + name + " preview"}
              className="absolute inset-0 size-full border-0"
              src={path + ".html"}
            />
          )}
        </div>
      ) : (
        <iframe
          ref={frame}
          title={framework + " " + name + " preview"}
          className="block w-full border-0"
          style={{ height: previewHeights[name] ?? 288 }}
          src={path + ".html"}
        />
      )}
      <div className="flex items-center justify-between gap-2 border-t bg-code px-4 py-3">
        <a
          href={
            heading
              ? "/docs/components/" + framework + "/" + name + "#installation"
              : "#installation"
          }
          className="truncate font-mono text-sm hover:underline"
        >
          {file}
        </a>
        <CopySource source={code ?? loadSource} label="Copy component" />
      </div>
    </section>
  )
}
