import { useState } from "react"
import {
  ArrowRight,
  BookOpen,
  Check,
  Circle,
  CircleCheck,
  CircleDashed,
  CircleDot,
  GraduationCap,
  Headphones,
  Landmark,
  Mic,
  PenLine,
  Plus,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@spanui/react/button"
import { Tabs } from "@spanui/react/tabs"
import { Overview } from "./create-overview"
import type { Design, PageStyles } from "@/lib/designs"
import type { Preset } from "@/lib/create-theme"
import { Mark } from "./design-art"
import s from "@/styles/design-preview.module.css"

const symbols = new Map<string, LucideIcon>([
  ["book-open", BookOpen],
  ["graduation-cap", GraduationCap],
  ["headphones", Headphones],
  ["landmark", Landmark],
  ["mic", Mic],
  ["pen-line", PenLine],
  ["star", Star],
  ["circle-check", CircleCheck],
  ["sparkles", Sparkles],
])

function PageSample({
  styles: t,
  original,
}: {
  styles: PageStyles
  original: boolean
}) {
  const [picked, select] = useState("action")
  const a = t.action
  const heading = t.heading
  const intro = t.intro
  const tile = t.tiles.find((item) => item.icon === picked)
  const size = (n?: number) => (n ? n + "px" : null)
  const info = tile
    ? [tile.text, tile.color, size(tile.radius) + " corners"]
    : picked === "heading"
      ? [
          "Heading",
          size(heading?.size),
          heading?.weight && "Weight " + heading.weight,
        ]
      : picked === "intro"
        ? ["Paragraph", size(intro?.size), intro?.color]
        : picked === "secondary"
          ? ["Secondary button", a?.radius === 999 ? "Pill" : size(a?.radius)]
          : [
              "Primary button",
              a?.fill,
              a?.height && a.height + "px high",
              a?.radius === 999 ? "Pill" : size(a?.radius),
            ]
  return (
    <>
      <div className={s.hero}>
        {heading && (
          <button
            className={s.headline}
            style={{
              fontWeight: heading.weight || 660,
              fontSize:
                "clamp(28px,6.6cqw," + Math.min(80, heading.size || 52) + "px)",
              color: original ? heading.color : undefined,
            }}
            onClick={() => select("heading")}
          >
            {heading.text}
          </button>
        )}
        {intro && (
          <button
            className={s.intro}
            style={{
              fontSize:
                "clamp(14px,2.4cqw," + Math.min(24, intro.size || 17) + "px)",
              color: original ? intro.color : undefined,
            }}
            onClick={() => select("intro")}
          >
            {intro.text}
          </button>
        )}
        {t.tiles.length > 0 && (
          <div className={s.tiles}>
            {t.tiles.map((item) => {
              const Icon = symbols.get(item.icon) ?? Sparkles
              return (
                <button
                  key={item.icon}
                  className={s.tile}
                  aria-pressed={picked === item.icon}
                  style={{ borderRadius: Math.min(item.radius, 50) }}
                  onClick={() => select(item.icon)}
                >
                  <Icon color={item.color} size={29} />
                  {item.text}
                </button>
              )
            })}
          </div>
        )}
        {a && (
          <div
            className={s.actions}
            style={{ fontSize: Math.min(a.size || 15, 20) }}
          >
            <Button onClick={() => select("action")}>
              {a.text}
              <ArrowRight size={17} />
            </Button>
            {a.secondary && (
              <Button variant="outline" onClick={() => select("secondary")}>
                {a.secondary}
              </Button>
            )}
          </div>
        )}
      </div>
      <div className={s.inspect}>
        <span>Select an element to inspect</span>
        <strong aria-live="polite">{info.filter(Boolean).join(" · ")}</strong>
      </div>
    </>
  )
}

const lists: Record<
  string,
  { title: string; rows: string[]; status: string[] }
> = {
  Linear: {
    title: "Cycle 24",
    rows: [
      "Refine onboarding flow",
      "Update API reference",
      "Publish release notes",
    ],
    status: ["In progress", "Backlog", "Done"],
  },
  GitHub: {
    title: "Pull requests",
    rows: [
      "Improve keyboard navigation",
      "Fix sidebar overflow",
      "Update dependencies",
    ],
    status: ["Review", "Draft", "Merged"],
  },
  Notion: {
    title: "Project brief",
    rows: [
      "Write the launch story",
      "Review visual direction",
      "Create a shared workspace",
    ],
    status: ["Writing", "Feedback", "Complete"],
  },
  Vercel: {
    title: "Deployments",
    rows: ["production", "preview / feature-search", "preview / docs"],
    status: ["Ready", "Building", "Ready"],
  },
  Spotify: {
    title: "Late nights",
    rows: ["Midnight train", "A quiet street", "After the rain"],
    status: ["3:12", "2:54", "4:23"],
  },
}
function Study({ name }: { name: string }) {
  const [current, choose] = useState(0)
  const [saved, save] = useState(false)
  const stripe = name === "Stripe"
  const list = lists[name]
  const points =
    current === 0
      ? [12, 24, 17, 26, 38, 33, 45, 36, 57, 51, 65, 56, 75, 80]
      : [28, 35, 48, 42, 38, 52, 55, 61, 65, 59, 80, 74, 85, 91]
  const line = points.map((y, i) => i * 40 + "," + (105 - y)).join(" ")
  return (
    <div className={s.canvas}>
      <div className={s.window} data-brand={name}>
        <header>
          <Mark name={name} />
          {stripe ? "Payments" : list.title}
          {stripe ? (
            <div className={s.range}>
              {["7 days", "30 days"].map((item, i) => (
                <Button
                  size="sm"
                  key={item}
                  variant={i === current ? "default" : "ghost"}
                  onClick={() => choose(i)}
                  aria-pressed={i === current}
                >
                  {item}
                </Button>
              ))}
            </div>
          ) : (
            <Button
              size="sm"
              variant={saved ? "outline" : "default"}
              onClick={() => save(!saved)}
            >
              {saved ? <Check /> : <Plus />}
              {saved ? "Saved" : "Save view"}
            </Button>
          )}
        </header>
        {stripe ? (
          <div className={s.chart}>
            <small>Gross volume</small>
            <strong>
              {current ? "$148,602.00" : "$48,240.00"}{" "}
              <span>{current ? "+24.5%" : "+18.2%"}</span>
            </strong>
            <svg
              viewBox="0 0 520 110"
              preserveAspectRatio="none"
              aria-label="Sample payment volume"
              role="img"
            >
              <defs>
                <linearGradient id="sales-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop stopColor="var(--primary)" stopOpacity=".23" />
                  <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon
                points={"0,110 " + line + " 520,110"}
                fill="url(#sales-fill)"
              />
              <polyline
                points={line}
                fill="none"
                stroke="var(--primary)"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <span>{current ? "30 days ago" : "7 days ago"}</span>
              <span>Today</span>
            </div>
          </div>
        ) : (
          <>
            {list.rows.map((row, i) => {
              const Icon = [CircleDot, CircleDashed, CircleCheck][i]
              return (
                <button
                  key={row}
                  className={s.row}
                  onClick={() => choose(i)}
                  aria-pressed={current === i}
                >
                  {name === "Spotify" ? <i /> : <Icon size={17} />}
                  <b>{row}</b>
                  <span>{list.status[i]}</span>
                </button>
              )
            })}
            <footer>
              <Circle size={10} fill="var(--primary)" color="var(--primary)" />{" "}
              {list.rows[current]} · {list.status[current]}
            </footer>
          </>
        )}
      </div>
    </div>
  )
}

export function DesignPreview({ d, p }: { d: Design; p: Preset }) {
  const sample =
    d.category ||
    d.details?.heading ||
    d.details?.action ||
    d.details?.intro ||
    d.details?.tiles.length
  const Frame = sample ? Tabs : "div"
  return (
    <Frame className={s.shell}>
      <div className={s.bar}>
        {sample ? (
          <div role="tablist" aria-label="Interactive preview">
            <button type="button" role="tab" aria-selected="true">
              Component preview
            </button>
            <button type="button" role="tab">
              Website preview
            </button>
          </div>
        ) : (
          <strong>Component preview</strong>
        )}
        <span>
          {p.font} · {p.mode}
        </span>
      </div>
      <div
        id="design-preview"
        data-nosnippet=""
        className={s.stage}
        data-style={p.style}
      >
        <div role={sample ? "tabpanel" : undefined}>
          <Overview icons={p.icons} />
        </div>
        {sample ? (
          <div role="tabpanel" hidden>
            {d.details ? (
              <PageSample styles={d.details} original={d.mode === p.mode} />
            ) : (
              <Study name={d.name} />
            )}
          </div>
        ) : null}
      </div>
    </Frame>
  )
}
