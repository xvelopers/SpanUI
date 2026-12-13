export type Position =
  | "top"
  | "bottom"
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"
type Notice = {
  description?: string
  type?: "success" | "error" | "info" | "warning" | "loading"
  duration?: number
  position?: Position
  action?: { label: string; onClick: () => void }
  dir?: "ltr" | "rtl"
}
type Message = Notice & { title: string; id: symbol }
function send(message: Message) {
  document.dispatchEvent(new CustomEvent("spanui:notify", { detail: message }))
  return () =>
    document.dispatchEvent(
      new CustomEvent("spanui:dismiss", { detail: message.id })
    )
}
export function toast(title: string, options: Notice = {}) {
  return send({ ...options, title, id: Symbol() })
}
toast.promise = function <T>(
  task: Promise<T>,
  labels: {
    loading: string
    success: string | ((value: T) => string)
    error: string
    position?: Position
  }
) {
  const id = Symbol()
  const dismiss = send({
    id,
    title: labels.loading,
    type: "loading",
    duration: 0,
    position: labels.position,
  })
  function settle(title: string, type: "success" | "error") {
    document.dispatchEvent(
      new CustomEvent("spanui:settle", { detail: { id, title, type } })
    )
  }
  task.then(
    (value) =>
      settle(
        typeof labels.success === "function"
          ? labels.success(value)
          : labels.success,
        "success"
      ),
    () => settle(labels.error, "error")
  )
  return dismiss
}

export function mount(
  host: HTMLElement,
  limit: number,
  icon: (name: NonNullable<Notice["type"]> | "dismiss") => SVGSVGElement
) {
  const events = new AbortController()
  const { signal } = events
  const stacks = new Map<string, ReturnType<typeof stack>>()
  function stack(position: string) {
    const panel = document.createElement("div")
    panel.popover = "manual"
    panel.dataset.position = position
    panel.setAttribute("role", "region")
    panel.setAttribute("aria-label", "Notifications")
    host.append(panel)

    const active = new Map<symbol, ReturnType<typeof card>>()
    let hovering = false
    function layout() {
      const all = Array.from(active.values()).reverse()
      const cards = all.slice(0, Math.max(1, limit))
      for (const entry of all) {
        const hidden = !cards.includes(entry)
        entry.item.hidden = hidden
        if (hidden) entry.pause()
      }
      if (!cards.length) return
      const expanded = hovering || panel.matches(":focus-within")
      panel.toggleAttribute("data-expanded", expanded)
      let offset = 0
      const heights = cards.map(
        ({ body }) => parseFloat(getComputedStyle(body).height) + 2
      )
      const front = heights[0]
      panel.style.setProperty("--front-height", front + "px")
      cards.forEach(({ item, pause, resume }, index) => {
        const height = heights[index]
        item.style.setProperty("--offset", offset + "px")
        item.style.setProperty("--height", height + "px")
        item.style.setProperty("--index", String(index))
        item.style.zIndex = String(cards.length - index)
        item.toggleAttribute("data-behind", index > 0)
        offset += height + 14
        if (expanded) pause()
        else resume()
      })
      const total = expanded ? offset - 14 : front + 12 * (cards.length - 1)
      panel.style.setProperty("--stack-height", total + "px")
      panel.toggleAttribute(
        "data-scroll",
        expanded && total > panel.clientHeight + 1
      )
    }
    const resize = new ResizeObserver(layout)
    function flush() {
      if (active.size && !panel.matches(":popover-open")) panel.showPopover()
      layout()
    }
    function card(message: Message) {
      const item = document.createElement("div")
      item.dataset.notice = ""
      const body = document.createElement("div")
      body.dataset.content = ""
      item.append(body)
      let timer = 0,
        remaining = 0,
        start = 0
      function pause() {
        if (!timer) return
        clearTimeout(timer)
        timer = 0
        remaining -= performance.now() - start
      }
      function resume() {
        if (timer || message.duration === 0) return
        start = performance.now()
        timer = window.setTimeout(dismiss, Math.max(0, remaining))
      }
      function dismiss() {
        if (!active.delete(message.id)) return
        pause()
        resize.unobserve(body)
        item.inert = true
        item.removeAttribute("role")
        item.dataset.leaving = ""
        const remove = () => {
          item.remove()
          if (!panel.childElementCount && panel.matches(":popover-open")) {
            panel.hidePopover()
            hovering = false
          }
        }
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) remove()
        else window.setTimeout(remove, 400)
        flush()
      }
      function button(text: string, click: () => void) {
        const el = document.createElement("button")
        el.type = "button"
        el.textContent = text
        el.onclick = click
        body.append(el)
        return el
      }
      function render(next: Message) {
        pause()
        message = next
        remaining = next.duration ?? 4000
        body.replaceChildren()
        const { title, description, type, action, dir } = next
        if (dir) item.dir = dir
        item.setAttribute("role", type === "error" ? "alert" : "status")
        if (type) {
          item.dataset.type = type
          body.append(icon(type))
        }
        const content = document.createElement("div")
        content.textContent = title
        if (description) {
          const p = document.createElement("p")
          p.textContent = description
          content.append(p)
        }
        body.append(content)
        if (action)
          button(action.label, () => {
            dismiss()
            action.onClick()
          })
        const close = button("", dismiss)
        close.setAttribute("aria-label", "Dismiss")
        close.append(icon("dismiss"))
      }
      render(message)
      item.tabIndex = 0
      item.onkeydown = (e) => {
        if (e.key === "Escape") dismiss()
      }
      let origin = 0
      item.onpointerdown = (e) => {
        if (e.button !== 0 || (e.target as Element).closest("button")) return
        origin = e.clientY
        item.setPointerCapture(e.pointerId)
      }
      item.onpointermove = (e) => {
        if (!item.hasPointerCapture(e.pointerId)) return
        item.style.transition = "none"
        item.style.translate = "0 " + (e.clientY - origin) + "px"
      }
      item.onpointercancel = () => {
        item.style.transition = ""
        item.style.translate = ""
      }
      item.onpointerup = (e) => {
        if (!item.hasPointerCapture(e.pointerId)) return
        item.style.transition = ""
        item.style.translate = ""
        if (Math.abs(e.clientY - origin) > 40) dismiss()
      }
      panel.append(item)
      resize.observe(body)
      return { item, body, pause, resume, dismiss, render }
    }
    panel.onpointerenter = () => {
      hovering = true
      layout()
    }
    panel.onpointerleave = () => {
      hovering = false
      layout()
    }
    panel.addEventListener("focusin", layout)
    panel.addEventListener("focusout", () => queueMicrotask(layout))
    window.addEventListener("resize", layout, { signal })
    return {
      add(message: Message) {
        active.set(message.id, card(message))
        flush()
      },
      dismiss(id: symbol) {
        active.get(id)?.dismiss()
      },
      settle(update: Message) {
        const card = active.get(update.id)
        if (card) {
          card.render(update)
          layout()
        }
      },
      destroy() {
        resize.disconnect()
        active.forEach((card) => card.pause())
        active.clear()
        panel.remove()
      },
    }
  }
  document.addEventListener(
    "spanui:notify",
    (event) => {
      const message = (event as CustomEvent<Message>).detail
      const position =
        message.position ?? host.dataset.defaultPosition ?? "top-center"
      const key = matchMedia("(max-width: 600px)").matches
        ? position.startsWith("bottom")
          ? "bottom-center"
          : "top-center"
        : position === "top" || position === "bottom"
          ? position + "-center"
          : position
      if (!stacks.has(key)) stacks.set(key, stack(key))
      stacks.get(key)!.add(message)
    },
    { signal }
  )
  document.addEventListener(
    "spanui:dismiss",
    (event) =>
      stacks.forEach((group) =>
        group.dismiss((event as CustomEvent<symbol>).detail)
      ),
    { signal }
  )
  document.addEventListener(
    "spanui:settle",
    (event) =>
      stacks.forEach((group) =>
        group.settle((event as CustomEvent<Message>).detail)
      ),
    { signal }
  )
  return () => {
    events.abort()
    stacks.forEach((group) => group.destroy())
  }
}
