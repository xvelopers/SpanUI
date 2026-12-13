function mountPanels(root: HTMLElement, storageKey?: string) {
  const one = (s: string) => root.querySelector<HTMLElement>(":scope > " + s)
  const list = one("[data-list]"),
    panel = one("[data-panel]")
  const left = one("[data-resize=list]")!,
    right = one("[data-resize=panel]")!
  const controller = new AbortController(),
    { signal } = controller
  const key = storageKey && storageKey + ".panels"
  let open = false,
    sizes = { list: 0, panel: 0 }
  try {
    const saved = key && JSON.parse(localStorage.getItem(key) ?? "null")
    if (saved) {
      open = saved.open === true
      for (const k of ["list", "panel"] as const)
        if (Number.isFinite(saved[k]) && saved[k] > 0) sizes[k] = saved[k]
    }
  } catch {}
  function save() {
    if (key)
      try {
        localStorage.setItem(key, JSON.stringify({ ...sizes, open }))
      } catch {}
  }
  const stack: { detail: HTMLElement; from: HTMLElement }[] = []
  function update() {
    const width = root.clientWidth,
      stacked = width < 800,
      wide = stack.length > 0 || root.hasAttribute("data-wide")
    const room = width >= 1060 || (!panel && width >= 680)
    const show = !!list && open && room
    const sideMin = panel && !stacked ? 300 : 0,
      mainMin = 400
    const bound = (x: number, min: number, max: number) =>
      Math.max(min, Math.min(x, max))
    const listMax = width - mainMin - sideMin
    const lw = show ? bound(sizes.list || 280, 220, listMax) : 0
    const sideMax = width - mainMin - lw
    const blockPage = root.parentElement?.classList.contains("pl-page")
    const sw = sideMin
      ? bound(
          sizes.panel ||
            Math.round((width - lw) * (wide || blockPage ? 0.5 : 0.38)),
          300,
          Math.min(
            sideMax,
            sizes.panel ? sideMax : wide ? 760 : blockPage ? 512 : 510
          )
        )
      : 0
    root.style.setProperty("--list-width", lw + "px")
    root.style.setProperty("--panel-width", sw + "px")
    root.toggleAttribute("data-stacked", stacked)
    root.toggleAttribute("data-list-inline", room)
    if (list) {
      if (!room && !list.hasAttribute("popover")) list.popover = "auto"
      if (room) list.removeAttribute("popover")
      list.hidden = room && !show
      root.querySelectorAll<HTMLElement>("[data-list-toggle]").forEach((b) => {
        b.setAttribute(
          "aria-expanded",
          String(room ? show : list.matches(":popover-open"))
        )
      })
    }
    for (const [handle, value, min, max] of [
      [left, lw, 220, listMax],
      [right, sw, 300, sideMax],
    ] as const) {
      handle.hidden = !value
      handle.setAttribute("aria-valuenow", String(value))
      handle.setAttribute("aria-valuemin", String(min))
      handle.setAttribute("aria-valuemax", String(max))
      handle.setAttribute("aria-valuetext", value + " pixels")
    }
  }
  const observer = new ResizeObserver(update)
  observer.observe(root)
  update()
  list?.addEventListener("toggle", update, { signal })
  for (const handle of [left, right]) {
    const side = handle === left ? "list" : "panel"
    const direction = () =>
      (side === "list" ? 1 : -1) *
      (getComputedStyle(root).direction === "rtl" ? -1 : 1)
    const current = () => Number(handle.getAttribute("aria-valuenow"))
    function resize(value: number) {
      sizes[side] = Math.max(
        Number(handle.getAttribute("aria-valuemin")),
        Math.min(value, Number(handle.getAttribute("aria-valuemax")))
      )
      update()
    }
    function reset() {
      sizes[side] = 0
      update()
      save()
    }
    let anchor = 0,
      initial = 0
    handle.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0) return
        anchor = e.clientX
        initial = current()
        handle.setPointerCapture(e.pointerId)
        root.setAttribute("data-resizing", "")
      },
      { signal }
    )
    handle.addEventListener(
      "pointermove",
      (e) => {
        if (handle.hasPointerCapture(e.pointerId))
          resize(initial + direction() * (e.clientX - anchor))
      },
      { signal }
    )
    handle.addEventListener(
      "lostpointercapture",
      () => {
        root.removeAttribute("data-resizing")
        save()
      },
      { signal }
    )
    handle.addEventListener("dblclick", reset, { signal })
    handle.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Home") {
          e.preventDefault()
          reset()
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault()
          resize(current() + direction() * (e.key === "ArrowRight" ? 32 : -32))
          save()
        }
      },
      { signal }
    )
  }
  function display() {
    if (!panel) return
    const active = stack.at(-1)?.detail
    for (const child of panel.children)
      if (child instanceof HTMLElement && child.tagName !== "STYLE")
        child.hidden = active
          ? child !== active
          : child.hasAttribute("data-detail")
    update()
  }
  function back() {
    const last = stack.pop()
    if (last) {
      display()
      last.from.focus()
    }
  }
  root.addEventListener(
    "click",
    (event) => {
      const button = (event.target as Element).closest<HTMLElement>(
        "[data-list-toggle],[data-open-detail],[data-back],[data-list-close]"
      )
      if (!button || button.closest(".pl-panels") !== root) return
      if (button.matches("[data-list-toggle],[data-list-close]") && list) {
        if (list.hasAttribute("popover")) list.togglePopover()
        else {
          open = !open
          update()
          save()
        }
      } else if (button.hasAttribute("data-back")) back()
      else {
        const detail = Array.from(
          panel?.querySelectorAll<HTMLElement>(":scope > [data-detail]") ?? []
        ).find((el) => el.dataset.detail === button.dataset.openDetail)
        if (detail) {
          stack.push({ detail, from: button })
          display()
          detail.tabIndex = -1
          detail.focus()
        }
      }
    },
    { signal }
  )
  root.addEventListener(
    "keydown",
    (e) => {
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        stack.length &&
        !root.querySelector(":popover-open,dialog[open]")
      ) {
        e.preventDefault()
        back()
      }
    },
    { signal }
  )
  root.addEventListener(
    "reset-panels",
    () => {
      sizes = { list: 0, panel: 0 }
      open = false
      stack.length = 0
      display()
      save()
    },
    { signal }
  )
  if (panel?.querySelector("[data-detail]")) display()
  return () => {
    controller.abort()
    observer.disconnect()
    list?.removeAttribute("popover")
  }
}
