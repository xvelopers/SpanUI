import { byteHex, colorHex, fromHSV, toHSV } from "./color-math"

export function pickerValue(value: string, native = false) {
  const hex = colorHex(value) ?? "#000000"
  return native ? hex.slice(0, 7) : hex
}

type Dropper = new () => {
  open(options: { signal: AbortSignal }): Promise<{ sRGBHex: string }>
}

const pickerPanel = `
  <span data-plane>
    <input type="range" aria-label="Saturation" />
    <input type="range" aria-label="Brightness" />
    <i></i>
  </span>
  <span data-rails>
    <button type="button" aria-label="Pick from screen" title="Pick from screen" hidden>
      <svg viewBox="0 0 24 24"><path d="m14 5 4-4a2.83 2.83 0 0 1 4 4l-4 4M12 5l7 7M14 7 3 18l-1 4 4-1L17 10"/></svg>
    </button>
    <span>
      <input type="range" aria-label="Hue" max="360" />
      <input type="range" aria-label="Opacity" />
    </span>
  </span>
  <span data-fields>
    <button type="button" data-format title="Switch between HEX and RGB">HEX<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
    <input type="text" data-hex spellcheck="false" autocomplete="off" maxlength="9" />
    <span data-rgb hidden>
      <input type="text" inputmode="numeric" aria-label="Red" maxlength="3" />
      <input type="text" inputmode="numeric" aria-label="Green" maxlength="3" />
      <input type="text" inputmode="numeric" aria-label="Blue" maxlength="3" />
    </span>
    <label><input type="text" aria-label="Opacity percent" inputmode="numeric" maxlength="3" />%</label>
  </span>
  <span data-presets role="group" aria-label="Preset colors"></span>`

export function setupColorPicker(
  root: HTMLElement,
  reset?: (value: string) => void
) {
  const input = root.querySelector("input")!
  const native = input.type === "color"
  const variant = root.dataset.variant || "default"
  const inline = !native && variant === "inline"
  const label = input.getAttribute("aria-label") || "Color"
  const initial = pickerValue(input.value, native)
  const controller = new AbortController()
  const { signal } = controller
  const body = document.createElement("span")
  body.dataset.pickerBody = ""
  root.append(body)
  let state = toHSV(initial)
  let paint = (_hex: string) => {}
  function update(hex: string, notify = false) {
    const changed = hex !== input.value
    if (fromHSV(state) !== hex) state = toHSV(hex, state)
    input.value = hex
    paint(hex)
    if (notify && changed) {
      input.dispatchEvent(new Event("input", { bubbles: true }))
      input.dispatchEvent(new Event("change", { bubbles: true }))
    }
  }
  function sync(value = input.value) {
    update(pickerValue(value, native))
  }
  function edit(field: HTMLInputElement, commit: () => void) {
    field.addEventListener("blur", commit)
    field.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== "Escape") return
      event.preventDefault()
      if (event.key === "Enter") commit()
      else sync()
      field.select()
    })
  }
  function bindHex(field: HTMLInputElement) {
    field.setAttribute("aria-label", label + " hex")
    edit(field, () => {
      const next = colorHex(field.value)
      if (!next || input.disabled) return sync()
      const alpha = state.a === 255 ? "" : byteHex(state.a)
      const length = field.value.trim().replace(/^#/, "").length
      update(
        native
          ? next.slice(0, 7)
          : next + ([3, 6].includes(length) ? alpha : ""),
        true
      )
    })
  }
  if (native) {
    if (variant !== "circle" && variant !== "swatch") {
      const field = document.createElement("input")
      field.type = "text"
      field.dir = "ltr"
      field.spellcheck = false
      field.disabled = input.disabled
      body.append(field)
      bindHex(field)
      paint = (hex) => {
        field.value = hex.toUpperCase()
      }
    }
  } else {
    const panel = document.createElement("span")
    panel.dataset.colorPanel = ""
    panel.dir = "ltr"
    panel.setAttribute("aria-label", label)
    panel.setAttribute("role", inline ? "group" : "dialog")
    panel.innerHTML = pickerPanel
    const trigger = document.createElement("button")
    if (!inline) {
      panel.popover = "auto"
      trigger.popoverTargetElement = panel
      trigger.type = "button"
      trigger.dataset.colorTrigger = ""
      trigger.disabled = input.disabled
      trigger.title = input.title
      trigger.setAttribute("aria-label", label)
      trigger.setAttribute("aria-haspopup", "dialog")
      trigger.innerHTML =
        '<i></i><span dir="ltr"></span><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>'
      body.append(trigger)
      function place() {
        if (!panel.matches(":popover-open")) return
        const rect = trigger.getBoundingClientRect()
        const { offsetWidth: w, offsetHeight: h } = panel
        const { clientWidth: width, clientHeight: height } =
          document.documentElement
        let x =
          getComputedStyle(root).direction === "rtl"
            ? rect.right - w
            : rect.left
        let y = rect.bottom + 8
        if (y + h > height - 8) {
          if (rect.top >= h + 16) y = rect.top - h - 8
          else {
            if (rect.right + w + 16 <= width) x = rect.right + 8
            else if (rect.left >= w + 16) x = rect.left - w - 8
            y = rect.top + (rect.height - h) / 2
          }
        }
        panel.style.left = Math.max(8, Math.min(x, width - w - 8)) + "px"
        panel.style.top = Math.max(8, Math.min(y, height - h - 8)) + "px"
      }
      let position: AbortController | undefined
      panel.addEventListener("toggle", () => {
        position?.abort()
        if (!panel.matches(":popover-open") || signal.aborted) return
        position = new AbortController()
        place()
        window.addEventListener("resize", place, { signal: position.signal })
        window.addEventListener("scroll", place, {
          capture: true,
          signal: position.signal,
        })
      })
      signal.addEventListener("abort", () => position?.abort())
    }
    body.append(panel)
    const plane = panel.querySelector<HTMLElement>("[data-plane]")!
    const [sat, bright, hue, opacity] = Array.from(
      panel.querySelectorAll<HTMLInputElement>("input[type=range]")
    )
    const hex = panel.querySelector<HTMLInputElement>("[data-hex]")!
    const rgb = panel.querySelector<HTMLElement>("[data-rgb]")!
    const channels = Array.from(rgb.querySelectorAll("input"))
    const percent = panel.querySelector<HTMLInputElement>("label input")!
    const format = panel.querySelector("button[data-format]")!
    const presets = panel.querySelector("[data-presets]")!
    const dropper = panel.querySelector("button")!
    const EyeDropper = (window as Window & { EyeDropper?: Dropper }).EyeDropper
    if (EyeDropper) {
      dropper.hidden = false
      dropper.onclick = async () => {
        try {
          const picked = await new EyeDropper().open({ signal })
          if (!signal.aborted) update(picked.sRGBHex.toLowerCase(), true)
        } catch (error) {
          if (!(error instanceof DOMException && error.name === "AbortError"))
            throw error
        }
      }
    }
    const palette = [
      "#18181b",
      "#ffffff",
      "#ef4444",
      "#f97316",
      "#eab308",
      "#22c55e",
      "#14b8a6",
      "#2563eb",
      "#7c3aed",
      "#ec4899",
    ]
    const buttons = palette.map((color) => {
      const button = document.createElement("button")
      button.type = "button"
      button.title = color.toUpperCase()
      button.setAttribute("aria-label", button.title)
      button.style.backgroundColor = color
      button.onclick = () => update(color, true)
      presets.append(button)
      return button
    })
    paint = (value) => {
      const solid = value.slice(0, 7)
      root.style.setProperty("--cp-value", value)
      panel.style.setProperty("--cp-solid", solid)
      plane.style.backgroundColor = "hsl(" + state.h + " 100% 50%)"
      const dot = plane.querySelector("i")!
      dot.style.left = state.s * 100 + "%"
      dot.style.top = (1 - state.v) * 100 + "%"
      if (!inline) {
        trigger.querySelector("span")!.textContent = value.toUpperCase()
        trigger.setAttribute("aria-description", value.toUpperCase())
      }
      sat.value = String(Math.round(state.s * 100))
      bright.value = String(Math.round(state.v * 100))
      hue.value = String(Math.round(state.h))
      opacity.value = percent.value = String(Math.round((state.a / 255) * 100))
      hex.value = solid.toUpperCase()
      channels.forEach((field, i) => {
        field.value = String(parseInt(solid.slice(1 + i * 2, 3 + i * 2), 16))
      })
      buttons.forEach((button, i) =>
        button.setAttribute("aria-pressed", String(value === palette[i]))
      )
    }
    const change = () => update(fromHSV(state), true)
    sat.oninput = () => {
      state.s = sat.valueAsNumber / 100
      change()
    }
    bright.oninput = () => {
      state.v = bright.valueAsNumber / 100
      change()
    }
    hue.oninput = () => {
      state.h = hue.valueAsNumber
      change()
    }
    opacity.oninput = () => {
      state.a = Math.round((opacity.valueAsNumber * 255) / 100)
      change()
    }
    function pick(event: PointerEvent) {
      const rect = plane.getBoundingClientRect()
      const unit = (n: number) => Math.min(1, Math.max(0, n))
      state.s = unit((event.clientX - rect.left) / rect.width)
      state.v = 1 - unit((event.clientY - rect.top) / rect.height)
      change()
    }
    plane.onpointerdown = (event) => {
      if (input.disabled || event.button !== 0) return
      plane.setPointerCapture(event.pointerId)
      pick(event)
    }
    plane.onpointermove = (event) => {
      if (plane.hasPointerCapture(event.pointerId)) pick(event)
    }
    bindHex(hex)
    format.addEventListener("click", () => {
      hex.hidden = !hex.hidden
      rgb.hidden = !hex.hidden
      format.firstChild!.textContent = hex.hidden ? "RGB" : "HEX"
    })
    channels.forEach((field) =>
      edit(field, () => {
        if (!/^\d+$/.test(field.value) || Number(field.value) > 255)
          return sync()
        update(
          "#" +
            channels.map((c) => byteHex(Number(c.value))).join("") +
            input.value.slice(7),
          true
        )
      })
    )
    edit(percent, () => {
      if (!/^\d+$/.test(percent.value) || Number(percent.value) > 100)
        return sync()
      if (Number(percent.value) !== Number(opacity.value)) {
        state.a = Math.round((Number(percent.value) * 255) / 100)
      }
      change()
    })
    if (input.disabled)
      panel
        .querySelectorAll("input,button")
        .forEach((el) => el.setAttribute("disabled", ""))
  }
  sync()
  input.addEventListener("input", () => sync(), { signal })
  input.addEventListener("change", () => sync(), { signal })
  input.form?.addEventListener(
    "reset",
    (event) =>
      queueMicrotask(() => {
        if (event.defaultPrevented || signal.aborted) return
        sync(initial)
        reset?.(initial)
      }),
    { signal }
  )
  return {
    sync,
    destroy() {
      controller.abort()
      body.remove()
      root.style.removeProperty("--cp-value")
    },
  }
}
