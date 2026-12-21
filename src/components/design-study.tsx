import { useState } from "react"
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Moon,
  Sun,
} from "lucide-react"
import { frameworks } from "@spanui/frameworks"
import { designs, type Design } from "@/lib/designs"
import {
  initial,
  fonts,
  encode,
  previewCSS,
  type Preset,
} from "@/lib/create-theme"
import { DesignPreview } from "./design-preview"
import { copyToClipboard } from "./copy-button"
import { useFramework } from "./framework-provider"
import Link from "./site-link"
import { Art, Mark, StudyCard } from "./design-art"
import s from "@/styles/design.module.css"

function preset(d: Design): Preset {
  const radius = d.radius ?? 10
  const t = d.details
  const a = t?.action
  const font =
    d.font ??
    fonts.find(
      (f) =>
        f.toLowerCase() ===
        d.typeface
          .toLowerCase()
          .replace(/sans$/, "")
          .replace(/^notioninter$/, "inter")
    ) ??
    "System"
  return {
    ...initial,
    base: d.base ?? "Neutral",
    font,
    mode: d.mode,
    primary: d.palette[0] as Preset["primary"],
    chart: (t
      ? (t.tiles[0]?.color ?? t.brand ?? d.palette[0])
      : (d.palette[1] ?? d.palette[0])) as Preset["primary"],
    imported: {
      mode: d.mode,
      background: t?.background,
      foreground: t?.foreground,
      surface: t?.surface,
      border: t?.border,
      muted: t?.muted,
      ink: a?.ink,
      buttonRadius:
        d.radius == null ? undefined : Math.min(999, Math.round(radius)),
      cardRadius: t?.tiles[0]?.radius,
      controlRadius: t?.controlRadius,
      menu: t?.menu,
      height:
        a?.height && a.height >= 28 && a.height <= 64
          ? Math.round(a.height)
          : undefined,
    },
    radius:
      radius === 0
        ? "None"
        : radius <= 8
          ? "Small"
          : radius <= 12
            ? "Medium"
            : radius < 50
              ? "Large"
              : "Full",
  }
}

function markdown(d: Design, p: Preset) {
  return (
    [
      "# " + d.name + " design system",
      d.description ??
        "Style estimate based on public HTML and CSS from " + d.domain + ".",
      "## Color",
      "Primary " +
        p.primary +
        " · Chart " +
        p.chart +
        " · Base " +
        p.base +
        " · " +
        p.mode +
        " mode",
      "Palette " + d.palette.join(", "),
      "## Typography and layout",
      "Use " +
        p.font +
        " for the interface." +
        (d.typeface ? " Source typeface reference — " + d.typeface + "." : ""),
      d.details?.heading?.size &&
        "Heading size · " + d.details.heading.size + "px",
      d.details?.intro?.size &&
        "Paragraph size · " + d.details.intro.size + "px",
      d.details?.foreground && "Text · " + d.details.foreground,
      d.details?.background && "Background · " + d.details.background,
      d.details?.border && "Border · " + d.details.border,
      "Button corners · " +
        (d.radius == null
          ? p.radius
          : d.radius >= 100
            ? "Pill"
            : d.radius + "px"),
      d.details?.action?.height &&
        "Button height · " + d.details.action.height + "px",
      d.details?.tiles[0] &&
        "Card corners · " + d.details.tiles[0].radius + "px",
      d.details?.brand && "CSS accent or primary token · " + d.details.brand,
      d.spacing.length
        ? "Spacing steps — " + d.spacing.join(", ") + " px."
        : "",
      "## Components",
      d.advice,
      "Use the project's SpanUI components and theme variables for controls, surfaces, focus rings and text. Keep keyboard focus visible and check contrast at mobile and desktop sizes.",
      "https://spanui.com/create?preset=" + encodeURIComponent(encode(p)),
    ]
      .filter(Boolean)
      .join("\n\n") + "\n"
  )
}

export function DesignStudy({
  design: d,
  reset,
}: {
  design: Design
  reset?: () => void
}) {
  const { framework } = useFramework()
  const [mode, setMode] = useState(d.mode)
  const [status, setStatus] = useState("")
  const [busy, setBusy] = useState(false)
  const p = { ...preset(d), mode }
  const details = d.details
  const create =
    "/create?framework=" +
    framework +
    "&preset=" +
    encodeURIComponent(encode(p))
  const related = designs
    .filter((x) => x.domain !== d.domain)
    .sort(
      (a, b) =>
        Number(b.category === d.category) - Number(a.category === d.category)
    )
  const md = markdown(d, p)
  const study =
    reset &&
    designs.find((item) => item.domain === d.domain.replace(/^www\./, ""))
  async function save() {
    setBusy(true)
    setStatus("")
    try {
      const { download } = await import("@/lib/create-download")
      await download(p, framework, new URL(create, location.origin).href)
    } catch {
      setStatus("Download failed. Please try again.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <article className={s.page} data-not-typeset>
      {reset ? (
        <button className={s.back} onClick={reset}>
          <ArrowLeft size={15} /> Try another URL
        </button>
      ) : (
        <Link href="/design" className={s.back}>
          <ArrowLeft size={15} /> Design gallery
        </Link>
      )}
      <div className={reset ? s.liveLead : s.lead}>
        <div>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={d.reference ?? "https://" + d.domain}
            className={s.source}
          >
            <Mark name={d.name} />
            {d.domain}
            <ArrowUpRight size={14} />
          </a>
          <h1>{d.name} design system</h1>
          <p>
            {d.description ??
              "Estimated from public HTML and CSS. Styles loaded by JavaScript may be missing."}
          </p>
          {d.coverage && (
            <p>
              Read {d.coverage.read} of {d.coverage.total} linked stylesheets
              {d.partial ? ". Some styles may be missing." : "."}
            </p>
          )}
          {study && (
            <Link className={s.studyLink} href={"/design/" + study.domain}>
              View our curated {study.name} study →
            </Link>
          )}
          <div className={s.actions}>
            <a className={s.primary} href={create}>
              Customize <ArrowUpRight size={16} />
            </a>
            <a
              className={s.secondary}
              href={
                "data:text/markdown;charset=utf-8," + encodeURIComponent(md)
              }
              download="DESIGN.md"
            >
              <Download size={15} /> DESIGN.md
            </a>
          </div>
        </div>
        {!reset && <Art design={d} />}
      </div>
      <div className={s.toolbar}>
        <h2>Interactive preview</h2>
        <div className={s.actions}>
          <button
            className={s.secondary}
            onClick={() => setMode(mode === "Light" ? "Dark" : "Light")}
          >
            {mode === "Light" ? <Moon size={16} /> : <Sun size={16} />}{" "}
            {mode === "Light" ? "Dark" : "Light"} mode
          </button>
          <button className={s.primary} disabled={busy} onClick={save}>
            <Download size={16} />
            {busy ? "Preparing…" : frameworks[framework].label + " ZIP"}
          </button>
        </div>
      </div>
      {status.startsWith("Download") && <p role="alert">{status}</p>}
      <style>{previewCSS(p, "#design-preview")}</style>
      <DesignPreview d={d} p={p} />
      <p className={s.previewNote}>
        {reset
          ? "The ZIP includes SpanUI components styled with the detected theme. Website content, images and scripts stay out of the download."
          : "The website preview is an illustration inspired by " +
            d.name +
            ". Colors, fonts and dimensions are approximations. This is not an official brand kit."}
      </p>
      <div className={s.toolbar}>
        <h2>Color palette</h2>
        <span role="status">
          {status || "Select a color to copy its hex value"}
        </span>
      </div>
      <p className={s.origin}>
        {d.token ? (
          <>
            The source CSS defines <code>{d.token}</code> as{" "}
            <code>{d.palette[0]}</code>. The layout and supporting colors are
            SpanUI’s interpretation.
          </>
        ) : details?.action ? (
          <>
            The “{details.action.text}” button uses{" "}
            <code>{details.action.fill}</code>
            {details.action.height
              ? " at " + details.action.height + "px high"
              : ""}
            .
            {details.brand && details.brand !== details.action.fill && (
              <>
                {" "}
                The site’s theme also defines <code>{details.brand}</code> as a
                primary or accent color.
              </>
            )}
          </>
        ) : (
          <>
            The primary color is an estimate from the stylesheet. No filled
            action could be matched.
          </>
        )}
      </p>
      <div className={s.palette}>
        {d.palette.map((c) => (
          <button
            key={c}
            onClick={async () =>
              setStatus(
                (await copyToClipboard(c)) ? c + " copied" : "Copy failed"
              )
            }
          >
            <i style={{ background: c }} />
            <code>
              {c}
              {status === c + " copied" ? (
                <Check size={14} />
              ) : (
                <Copy size={13} />
              )}
            </code>
            {details && (
              <small>
                {c === d.palette[0]
                  ? "Primary"
                  : c === details.foreground
                    ? "Text"
                    : c === details.background
                      ? "Background"
                      : c === details.muted
                        ? "Muted text"
                        : c === details.border
                          ? "Border"
                          : c === details.surface
                            ? "Surface"
                            : c === details.brand
                              ? "Theme token"
                              : (details.tiles.find((t) => t.color === c)
                                  ?.text ?? "Accent")}
              </small>
            )}
          </button>
        ))}
      </div>
      <div className={s.tokens}>
        <section>
          <h2>Typography</h2>
          <strong>{d.typeface || "Not detected"}</strong>
          <p>Preview font · {p.font}</p>
          {details?.heading?.size && (
            <p>
              Heading · {details.heading.size}px{" "}
              {details.heading.weight && " / " + details.heading.weight}
            </p>
          )}
          {details?.intro?.size && <p>Paragraph · {details.intro.size}px</p>}
        </section>
        <section>
          <h2>Button corners</h2>
          <strong>
            {d.radius === null
              ? "Not detected"
              : d.radius >= 100
                ? "Pill"
                : d.radius + "px"}
          </strong>
          <p>
            {details?.tiles[0]
              ? "Card corners · " + details.tiles[0].radius + "px"
              : "SpanUI preset · " + p.radius}
          </p>
        </section>
        <section>
          <h2>Spacing</h2>
          <strong>
            {d.spacing.length ? d.spacing.join(" · ") : "Not detected"}
          </strong>
          <p>Values in pixels</p>
        </section>
      </div>
      {d.advice && (
        <section className={s.advice}>
          <h2>Designing with {d.name}’s visual style</h2>
          <p>{d.advice}</p>
        </section>
      )}
      <div className={s.toolbar}>
        <h2>More design systems</h2>
        <Link href="/design">View all</Link>
      </div>
      <div className={s.grid}>
        {related.slice(0, 3).map((other) => (
          <StudyCard key={other.domain} design={other} />
        ))}
      </div>
    </article>
  )
}
