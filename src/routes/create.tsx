import { ColorPicker } from "@spanui/react/color-picker"
import { useState, useRef, useEffect, type ReactNode } from "react"
import { createFileRoute, useHydrated } from "@tanstack/react-router"
import { pageHead } from "@/lib/head"
import { Checkbox } from "@spanui/react/checkbox"
import {
  isAdapter,
  isFramework,
  frameworks,
  frameworkIds,
} from "@spanui/frameworks"
import { themeSetup } from "@/lib/theme-setup"
import { components } from "@spanui/navigation"
import { Button } from "@spanui/react/button"
import { StylePicker } from "@/components/create-style-picker"
import { DropdownMenu } from "@spanui/react/dropdown-menu"
import { DropdownMenuTrigger } from "@spanui/react/dropdown-menu-trigger"
import { DropdownMenuItem } from "@spanui/react/dropdown-menu-item"
import { SegmentedControl } from "@spanui/react/segmented-control"
import { Select } from "@spanui/react/select"
import { useFramework } from "@/components/framework-provider"
import { copyToClipboard } from "@/components/copy-button"
import { AdvancedColors } from "@/components/create-advanced-colors"
import { Overview } from "@/components/create-overview"
import glassMotion from "@/styles/create-glass-motion.css?raw"
import {
  bases,
  colors,
  fonts,
  radii,
  iconSets,
  modes,
  keys,
  initial,
  encode,
  decode,
  shuffle,
  previewCSS,
  themeCSS,
  themeFonts,
  type Preset,
} from "@/lib/create-theme"
import { themeBase, themePalette } from "@/lib/themes/styles/default"
import {
  Check,
  Link2,
  Shuffle,
  RotateCcw,
  Download,
  Copy,
  Sun,
  Moon,
  Monitor,
  Pause,
  Play,
  SlidersHorizontal,
  X,
  Shapes,
  Radius,
  Type,
} from "lucide-react"

const previews = [
  { value: "overview", label: "Overview" },
  ...components.map(({ name, title }) => ({ value: name, label: title })),
]
export const Route = createFileRoute("/create")({
  validateSearch: (
    search: Record<string, unknown>
  ): {
    framework?: keyof typeof frameworks
    preset?: string
    preview?: string
  } => ({
    framework: isFramework(search.framework) ? search.framework : undefined,
    preset:
      typeof search.preset === "string"
        ? encode(decode(search.preset))
        : undefined,
    preview: previews.find((p) => p.value === search.preview)?.value,
  }),
  head: () =>
    pageHead(
      "/create",
      "Create a theme",
      "Customize colors, typography and shape, preview SpanUI components and export your theme for React, Vue, Svelte, Angular or HTML."
    ),
  component: Create,
})

function Choice<T extends string>({
  label,
  value,
  options,
  icon,
  change,
  swatch,
}: {
  label: string
  value: T
  options: readonly T[]
  icon?: ReactNode
  change: (value: T) => void
  swatch?: (v: T) => string
}) {
  return (
    <div className="cr-choice">
      <DropdownMenu>
        <DropdownMenuTrigger variant="ghost" className="cr-trigger">
          <span>
            <small>{label}</small>
            {value}
          </span>
          {!swatch && icon}
        </DropdownMenuTrigger>
        {options.map((v) => (
          <DropdownMenuItem
            key={v}
            onClick={() => change(v)}
            aria-current={v === value || undefined}
          >
            {swatch && (
              <i className="cr-dot" style={{ background: swatch(v) }} />
            )}
            {v}
            {v === value && <Check size={14} className="cr-check" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenu>
      {swatch && (
        <ColorPicker
          variant="circle"
          aria-label={"Custom " + label.toLowerCase()}
          title={"Pick a custom " + label.toLowerCase()}
          value={swatch(value)}
          onValueChange={(next) => change(next as T)}
        />
      )}
    </div>
  )
}

function FrameworkPicker() {
  const { framework, selectFramework } = useFramework()
  return (
    <SegmentedControl fullWidth aria-label="Export framework">
      {frameworkIds.map((id) => (
        <label key={id}>
          <input
            type="radio"
            name="framework"
            value={id}
            checked={id === framework}
            onChange={() => selectFramework(id)}
          />
          {frameworks[id].label}
        </label>
      ))}
    </SegmentedControl>
  )
}

type Motion = "running" | "paused" | undefined

function Example({
  id,
  preset,
  motion,
}: {
  id: string
  preset: Preset
  motion: Motion
}) {
  const { framework } = useFramework()
  const ref = useRef<HTMLIFrameElement>(null)
  const css =
    previewCSS(preset, "html:root") +
    (motion ? glassMotion : "") +
    "\nhtml:root body {font-family:var(--font-sans);color:var(--foreground)}"
  function styleFrame() {
    const doc = ref.current?.contentDocument
    if (!doc?.head) return
    const style =
      doc.getElementById("create-theme") ?? doc.createElement("style")
    style.id = "create-theme"
    if (style.textContent !== css) style.textContent = css
    if (!style.isConnected) doc.head.append(style)
    if (motion) doc.documentElement.dataset.glassMotion = motion
    else delete doc.documentElement.dataset.glassMotion
  }
  useEffect(styleFrame, [css, motion])
  return (
    <iframe
      ref={ref}
      title={frameworks[framework].label + " " + id + " preview"}
      src={"/standalone/" + framework + "-" + id + ".html"}
      onLoad={styleFrame}
    />
  )
}

function Create() {
  // The static document always contains the default overview. Apply shared links after hydration.
  const hydrated = useHydrated()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { framework } = useFramework()
  const p = hydrated ? decode(search.preset) : initial
  const preview = hydrated ? (search.preview ?? "overview") : "overview"
  const [expanded, setExpanded] = useState(false)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const followPreference = () => setPlaying(!preference.matches)
    followPreference()
    preference.addEventListener("change", followPreference)
    return () => preference.removeEventListener("change", followPreference)
  }, [])
  const motion: Motion =
    p.style !== "Liquid Glass" || p.overrides?.background
      ? undefined
      : playing
        ? "running"
        : "paused"
  const motionLabel = playing
    ? "Pause background animation"
    : "Play background animation"
  const dialog = useRef<HTMLDialogElement>(null)
  const [message, setMessage] = useState("")
  const [includeLayouts, setIncludeLayouts] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const canvas = useRef<HTMLDivElement>(null)
  useEffect(() => {
    canvas.current?.scrollTo(0, 0)
  }, [preview])
  useEffect(() => {
    if (!message) return
    const timeout = setTimeout(() => setMessage(""), 2200)
    return () => clearTimeout(timeout)
  }, [message])
  function update(patch: Partial<Preset>, target = preview) {
    const next = { ...p, ...patch }
    if (patch.style || patch.base) next.imported = patch.imported
    if (next.imported && patch.primary)
      next.imported = { ...next.imported, ink: undefined }
    if (next.imported && patch.radius)
      next.imported = {
        ...next.imported,
        buttonRadius: undefined,
        cardRadius: undefined,
        controlRadius: undefined,
        menu: next.imported.menu && {
          ...next.imported.menu,
          radius: undefined,
          itemRadius: undefined,
        },
      }
    void navigate({
      replace: true,
      resetScroll: false,
      search: {
        framework,
        preset: encode(next),
        preview: target === "overview" ? undefined : target,
      },
    })
  }
  function link() {
    const url = new URL("/create", location.origin)
    url.searchParams.set("framework", framework)
    url.searchParams.set("preset", encode(p))
    if (preview !== "overview") url.searchParams.set("preview", preview)
    return url.href
  }
  async function copy(value: string, label: string) {
    setMessage(
      (await copyToClipboard(value)) ? label + " copied" : "Copy failed"
    )
  }
  async function save() {
    setBusy(true)
    setError("")
    try {
      const { download } = await import("@/lib/create-download")
      await download(p, framework, link(), includeLayouts)
    } catch {
      setError(
        "Could not download the files. Check your connection and try again."
      )
    } finally {
      setBusy(false)
    }
  }
  const css = themeCSS(p)
  const fontNames = themeFonts(p).join(" and ")
  const accentColor = (value: Preset["primary"]) =>
    themePalette(p, value)[p.mode === "Dark" ? 1 : 0]
  return (
    <div className="cr-shell" data-not-typeset>
      <h1 className="cr-hidden">SpanUI Create</h1>
      <aside
        className="cr-rail"
        aria-label="Customize theme"
        data-expanded={expanded}
      >
        <div className="cr-top">
          <Select
            aria-label="Preview"
            className="cr-preview-select"
            items={previews}
            value={preview}
            alignItemWithTrigger={false}
            onValueChange={(id) => {
              update({}, id)
              setExpanded(false)
            }}
          />
          {motion && (
            <Button
              variant="outline"
              size="icon"
              className="cr-motion"
              aria-label={motionLabel}
              title={motionLabel}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause /> : <Play />}
            </Button>
          )}
          <Button
            className="cr-mobile"
            variant="ghost"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            aria-controls="create-settings"
          >
            {expanded ? <X /> : <SlidersHorizontal />}
            {expanded ? "Done" : "Customize"}
          </Button>
        </div>
        <div className="cr-scroll" id="create-settings">
          <StylePicker preset={p} change={update} />
          <div className="cr-group">
            <Choice
              label="Base color"
              value={p.base}
              options={keys(bases)}
              icon={
                <i
                  className="cr-dot"
                  style={{ background: themeBase(p)[6] }}
                />
              }
              change={(base) => update({ base })}
            />
            <Choice
              label="Primary color"
              value={p.primary}
              options={keys(colors)}
              swatch={accentColor}
              change={(primary) => update({ primary })}
            />
            <Choice
              label="Chart color"
              value={p.chart}
              options={["Auto", ...keys(colors)]}
              swatch={(v) => accentColor(v === "Auto" ? p.primary : v)}
              change={(chart) => update({ chart })}
            />
          </div>
          <AdvancedColors preset={p} update={update} />
          <div className="cr-group">
            <Choice
              label="Font"
              value={p.font}
              options={fonts}
              icon={<Type />}
              change={(font) => update({ font })}
            />
            <Choice
              label="Icon library"
              value={p.icons}
              options={iconSets}
              icon={<Shapes />}
              change={(icons) => update({ icons })}
            />
            <Choice
              label="Radius"
              value={p.radius}
              options={keys(radii)}
              icon={<Radius />}
              change={(radius) => update({ radius })}
            />
            <div className="cr-appearance">
              <Choice
                label="Appearance"
                value={p.mode}
                options={modes}
                icon={<Monitor />}
                change={(mode) => update({ mode })}
              />
            </div>
          </div>
        </div>
        <div className="cr-actions">
          <Button
            variant="outline"
            aria-label="Shuffle theme"
            onClick={() => update({ ...shuffle(p.mode), overrides: undefined })}
          >
            <Shuffle /> Shuffle
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Reset theme"
            title="Reset theme"
            onClick={() => update({ ...initial, overrides: undefined })}
          >
            <RotateCcw />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Share preset"
            title="Copy preset link"
            onClick={() => copy(link(), "Link")}
          >
            <Link2 />
          </Button>
          <Button
            className="cr-code"
            onClick={() => dialog.current?.showModal()}
          >
            Get Code
          </Button>
        </div>
      </aside>
      <div className="cr-stage">
        <style>
          {previewCSS(p, ":is(#create-preview, #cr-current-style, #cr-colors)")}
        </style>
        {motion && <style>{glassMotion}</style>}
        <div
          id="create-preview"
          ref={canvas}
          data-glass-motion={preview === "overview" ? motion : undefined}
          data-view={preview}
          data-style={p.style}
        >
          {preview === "overview" ? (
            <Overview icons={p.icons} />
          ) : (
            <Example
              key={framework + "-" + preview}
              id={preview}
              preset={p}
              motion={motion}
            />
          )}
        </div>
        <SegmentedControl
          aria-label="Preview appearance"
          className="cr-mode"
          size="sm"
        >
          {modes.map((mode, i) => {
            const Icon = [Sun, Moon, Monitor][i]
            return (
              <label key={mode} title={mode}>
                <input
                  type="radio"
                  name="appearance"
                  aria-label={mode}
                  checked={p.mode === mode}
                  onChange={() => update({ mode })}
                />
                <Icon size={15} />
              </label>
            )
          })}
        </SegmentedControl>
        <div role="status" className="cr-status">
          {message}
        </div>
      </div>
      <dialog
        id="create-export"
        ref={dialog}
        aria-labelledby="create-title"
        onClose={() => {
          setMessage("")
          setError("")
        }}
      >
        <div className="cr-dialog">
          <div className="cr-line">
            <h2 id="create-title">Get Code</h2>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </Button>
          </div>
          <FrameworkPicker />
          <p>
            Download all {components.length} {frameworks[framework].label}{" "}
            components with theme.css
            {!fontNames ? "" : ", " + fontNames + " font files"} and the{" "}
            {p.icons} icons from the overview.
          </p>
          {isAdapter(framework) && (
            <label className="cr-layouts">
              <Checkbox
                checked={includeLayouts}
                onCheckedChange={setIncludeLayouts}
                disabled={busy}
              />
              Include layouts and dashboard widgets
            </label>
          )}
          <div className="cr-line">
            <strong>theme.css</strong>
            <Button
              size="sm"
              variant="outline"
              onClick={() => copy(css, "CSS")}
            >
              <Copy /> Copy CSS
            </Button>
          </div>
          <pre tabIndex={0}>
            <code>{css}</code>
          </pre>
          <p>
            {framework === "html"
              ? "Open index.html to browse the examples offline."
              : "Copy spanui/ into src/ and import ./spanui/theme.css in " +
                themeSetup[framework].entry +
                "."}
            {fontNames
              ? " If you copy only the CSS, load " +
                fontNames +
                " in your project."
              : ""}
          </p>
          <div className="cr-line">
            <Button variant="outline" onClick={() => copy(link(), "Link")}>
              <Link2 /> Share preset
            </Button>
            <Button disabled={busy} onClick={save}>
              <Download />
              {busy ? "Preparing…" : "Download ZIP"}
            </Button>
          </div>
          <div role="status">{error || message}</div>
        </div>
      </dialog>
    </div>
  )
}
