import { useLayoutEffect, useRef, useState } from "react"
import { ChevronDown, RotateCcw, TriangleAlert } from "lucide-react"
import { ColorPicker } from "@spanui/react/color-picker"
import { encode, type Preset } from "@/lib/create-theme"
import { advancedColors, type AdvancedColor } from "@/lib/themes/tokens"
import { buttonContrast } from "@/lib/themes/generator"

const labels: Record<AdvancedColor, string> = {
  background: "Background",
  foreground: "Text color",
  "muted-foreground": "Muted text",
  "primary-foreground": "Primary button text",
  border: "Border color",
  card: "Card background",
}

const samples = [...advancedColors, "primary"] as const
type Colors = Record<(typeof samples)[number], string>

// Ask the browser to resolve the current recipe's light-dark() and color-mix()
// values. The picker needs sRGB hex even for styles that use other color spaces.
function readColors(root: HTMLElement) {
  const canvas = document.createElement("canvas")
  canvas.width = samples.length
  canvas.height = 1
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  samples.forEach((_, i) => {
    ctx.fillStyle = getComputedStyle(root.children[i]).color
    ctx.fillRect(i, 0, 1, 1)
  })
  const pixels = ctx.getImageData(0, 0, samples.length, 1).data
  const result = {} as Colors
  samples.forEach((key, i) => {
    const start = i * 4
    const end = start + (pixels[start + 3] === 255 ? 3 : 4)
    result[key] =
      "#" +
      Array.from(pixels.slice(start, end), (n) =>
        n.toString(16).padStart(2, "0")
      ).join("")
  })
  return result
}

export function AdvancedColors({
  preset,
  update,
}: {
  preset: Preset
  update: (patch: Partial<Preset>) => void
}) {
  const probe = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Colors>()
  const code = encode(preset)
  useLayoutEffect(() => {
    const refresh = () => setValues(readColors(probe.current!))
    refresh()
    const preference = matchMedia("(prefers-color-scheme: dark)")
    preference.addEventListener("change", refresh)
    return () => preference.removeEventListener("change", refresh)
  }, [code])

  const { overrides, imported } = preset
  function change(key: AdvancedColor, color?: string) {
    const next = { ...overrides }
    if (color) next[key] = color
    else delete next[key]
    const patch: Partial<Preset> = {
      overrides: Object.keys(next).length ? next : undefined,
    }
    if (key === "primary-foreground" && !color && imported?.ink)
      patch.imported = { ...imported, ink: undefined }
    update(patch)
  }
  const ratio =
    values &&
    buttonContrast(
      values["primary-foreground"],
      values.primary,
      values.card,
      values.background
    )
  const warn = ratio !== undefined && ratio < 4.5
  return (
    <>
      <div id="cr-colors" ref={probe} hidden aria-hidden="true">
        {samples.map((key) => (
          <i key={key} style={{ color: "var(--" + key + ")" }} />
        ))}
      </div>
      <details className="cr-advanced">
        <summary>
          Advanced colors
          {warn && <TriangleAlert size={14} aria-label="Low contrast" />}
          <ChevronDown size={15} />
        </summary>
        <div className="cr-colors-list">
          {advancedColors.map((key) => {
            const label = labels[key]
            const button = key === "primary-foreground"
            const custom = overrides?.[key]
            const detected =
              button && imported?.ink && imported.mode === preset.mode
            const value = custom ?? values?.[key] ?? "#000000"
            return (
              <div key={key} className="cr-color-row">
                <div>
                  <span>{label}</span>
                  <small>
                    {value.toUpperCase()}
                    {!custom && detected && " - Imported"}
                  </small>
                </div>
                {button ? (
                  <button
                    type="button"
                    className="cr-color-auto"
                    aria-label="Automatic primary button text"
                    aria-pressed={!custom && !detected}
                    onClick={() => change(key)}
                  >
                    Auto
                  </button>
                ) : (
                  custom && (
                    <button
                      type="button"
                      className="cr-color-reset"
                      aria-label={"Reset " + label.toLowerCase()}
                      title={"Reset " + label.toLowerCase()}
                      onClick={() => change(key)}
                    >
                      <RotateCcw size={13} />
                    </button>
                  )
                )}
                <ColorPicker
                  variant="circle"
                  aria-label={label}
                  title={"Pick " + label.toLowerCase()}
                  value={value}
                  onValueChange={(color) => change(key, color)}
                />
                {button && (
                  <div
                    role="status"
                    className="cr-contrast"
                    data-warning={warn}
                  >
                    {ratio !== undefined &&
                      (warn
                        ? "Low contrast (" +
                          (Math.floor(ratio * 100) / 100).toFixed(2) +
                          ":1). Choose Auto or aim for 4.5:1."
                        : "Button contrast " + ratio.toFixed(2) + ":1")}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <p>Custom colors apply in both light and dark modes.</p>
      </details>
    </>
  )
}
