export type Item = {
  group?: string
  value: string
  label: string
  disabled?: boolean
}

function options(menu: HTMLElement) {
  return Array.from(
    menu.querySelectorAll<HTMLElement>(
      "[role=option]:not([aria-disabled=true]):not([hidden])"
    )
  )
}

export function openMenu(
  button: HTMLButtonElement,
  menu: HTMLElement,
  key = ""
) {
  if (menu.matches(":popover-open")) {
    if (!key) menu.hidePopover()
    return
  }
  const list = options(menu)
  if (!list.length || button.disabled) return
  const current =
    list.find((option) => option.getAttribute("aria-selected") === "true") ??
    list[0]
  const rect = button.getBoundingClientRect()
  menu.style.width = Math.min(innerWidth - 16, Math.max(rect.width, 144)) + "px"
  menu.showPopover()
  const position = () => {
    const r = button.getBoundingClientRect()
    menu.style.left =
      Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, r.left)) + "px"
    const fitsBelow = r.bottom + 4 + menu.offsetHeight <= innerHeight - 8
    const align = menu.dataset.alignItem !== "false"
    const top = align
      ? r.top + (r.height - current.offsetHeight) / 2 - current.offsetTop
      : fitsBelow
        ? r.bottom + 4
        : r.top - menu.offsetHeight - 4
    menu.dataset.side = align ? "center" : fitsBelow ? "bottom" : "top"
    menu.style.top =
      Math.max(8, Math.min(innerHeight - menu.offsetHeight - 8, top)) + "px"
    menu.style.transformOrigin =
      "center " + (r.top + r.height / 2 - menu.offsetTop) + "px"
  }
  position()
  button.setAttribute("aria-expanded", "true")
  current.focus({ preventScroll: true })
  const controller = new AbortController()
  const signal = controller.signal
  menu.addEventListener(
    "beforetoggle",
    () => {
      controller.abort()
      button.setAttribute("aria-expanded", "false")
      if (menu.contains(document.activeElement))
        button.focus({ preventScroll: true })
    },
    { once: true }
  )
  window.addEventListener("resize", position, { signal })
  document.addEventListener(
    "scroll",
    (event) => {
      if (!menu.contains(event.target as Node)) position()
    },
    { capture: true, signal }
  )
  let search = ""
  let last = 0
  function navigate(key: string) {
    const index = list.indexOf(document.activeElement as HTMLElement)
    let target: HTMLElement | undefined
    if (key === "ArrowDown") target = list[(index + 1) % list.length]
    else if (key === "ArrowUp")
      target = list[(index - 1 + list.length) % list.length]
    else if (key === "Home") target = list[0]
    else if (key === "End") target = list[list.length - 1]
    else if (key.length === 1) {
      const now = Date.now()
      search = (now - last < 600 ? search : "") + key.toLowerCase()
      last = now
      target = list.find((item) =>
        item.textContent?.trim().toLowerCase().startsWith(search)
      )
    }
    target?.focus({ preventScroll: true })
    const active = target ?? current
    const y = active.offsetTop
    if (y < menu.scrollTop) menu.scrollTop = y
    else if (y + active.offsetHeight > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = y + active.offsetHeight - menu.clientHeight
  }
  navigate(key)
  menu.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Tab") {
        menu.hidePopover()
        return
      }
      if (
        event.key === "Escape" ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      )
        return
      event.preventDefault()
      if (event.key === "Enter" || event.key === " ")
        (event.target as HTMLElement).click()
      else navigate(event.key)
    },
    { signal }
  )
  menu.addEventListener(
    "focusout",
    (event) =>
      queueMicrotask(() => {
        if (
          menu.matches(":popover-open") &&
          event.relatedTarget !== button &&
          // A touch can move focus between options before activeElement updates.
          !(
            event.relatedTarget instanceof Node &&
            menu.contains(event.relatedTarget)
          ) &&
          !menu.contains(document.activeElement)
        )
          menu.hidePopover()
      }),
    { signal }
  )
}

export function onKey(
  event: KeyboardEvent,
  button: HTMLButtonElement,
  menu: HTMLElement
) {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (
    ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) ||
    (event.key.length === 1 && event.key !== " ")
  ) {
    event.preventDefault()
    openMenu(button, menu, event.key)
  }
}
