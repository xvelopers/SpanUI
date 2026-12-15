import { place } from "./placement"

function menuKeys(event: KeyboardEvent, popup: HTMLElement) {
  const items = Array.from(
    popup.querySelectorAll<HTMLElement>("[role^=menuitem]:not(:disabled)")
  ).filter((item) => item.closest("[role=menu]") === popup)
  const at = items.indexOf(document.activeElement as HTMLElement)
  if (event.key === "Tab") {
    popup.hidePopover()
    return
  }
  let next
  if (event.key === "ArrowUp")
    next = items[(at + items.length - 1) % items.length]
  else if (event.key === "ArrowDown") next = items[(at + 1) % items.length]
  else if (event.key === "Home") next = items[0]
  else if (event.key === "End") next = items[items.length - 1]
  else if (event.key.length === 1 && event.key !== " ")
    next = items.find((i) =>
      i.textContent?.trim().toLowerCase().startsWith(event.key.toLowerCase())
    )
  if (next) {
    event.preventDefault()
    next.focus()
  }
}
export function connect(button: HTMLButtonElement, popup: HTMLElement) {
  const ctrl = new AbortController()
  const { signal } = ctrl
  let point: { x: number; y: number } | undefined
  const positions: Array<() => void> = []
  for (const child of popup.querySelectorAll<HTMLElement>(
    "[role=menu][popover]"
  )) {
    // A component host may wrap either the trigger or its panel.
    // Prefer the trigger in this submenu, keeping bare sibling markup valid.
    const parent =
      child.closest(".ui-dropdown-menu-sub")
        ?.querySelector<HTMLElement>(".ui-dropdown-menu-sub-trigger") ??
      (child.previousElementSibling as HTMLElement | null)
    function positionChild() {
      if (!parent || !child?.matches(":popover-open")) return
      const box = parent.getBoundingClientRect()
      const right = box.right + child.offsetWidth + 8 <= innerWidth
      child.dataset.side = right ? "right" : "left"
      child.style.left =
        Math.max(
          6,
          Math.min(
            innerWidth - child.offsetWidth - 6,
            right ? box.right + 2 : box.left - child.offsetWidth - 2
          )
        ) + "px"
      child.style.top =
        Math.max(
          6,
          Math.min(innerHeight - child.offsetHeight - 6, box.top - 4)
        ) + "px"
    }
    function showChild(focus: boolean) {
      if (!child || !parent) return
      if (!child.matches(":popover-open")) child.showPopover()
      parent.setAttribute("aria-expanded", "true")
      positionChild()
      if (focus)
        child
          .querySelector<HTMLElement>("[role^=menuitem]:not(:disabled)")
          ?.focus({ preventScroll: true })
    }
    if (parent) {
      positions.push(positionChild)
      parent.addEventListener(
        "click",
        (event) => {
          event.stopPropagation()
          showChild(true)
        },
        { signal }
      )
      parent.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "mouse" && !child.matches(":popover-open"))
            showChild(false)
        },
        { signal }
      )
      parent.addEventListener(
        "keydown",
        (event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault()
            event.stopPropagation()
            showChild(true)
          }
        },
        { signal }
      )
      child.addEventListener(
        "keydown",
        (event) => {
          event.stopPropagation()
          if (event.key === "ArrowLeft" || event.key === "Escape") {
            event.preventDefault()
            child.hidePopover()
            parent.focus({ preventScroll: true })
          } else menuKeys(event, child)
        },
        { signal }
      )
      child.addEventListener(
        "beforetoggle",
        (event) => {
          if ((event as ToggleEvent).newState === "closed")
            parent.setAttribute("aria-expanded", "false")
        },
        { signal }
      )
      function exitChild(event: Event) {
        const target = event.target as Element
        if (
          child?.matches(":popover-open") &&
          !child.contains(target) &&
          !parent?.contains(target) &&
          target.closest("[role^=menuitem]")
        )
          child.hidePopover()
      }
      popup.addEventListener("pointerover", exitChild, { signal })
      popup.addEventListener("focusin", exitChild, { signal })
    }
  }
  function position() {
    place(button, popup, point)
    for (const update of positions) update()
  }
  function open(last = false) {
    if (!popup.matches(":popover-open")) popup.showPopover()
    position()
    button.setAttribute("aria-expanded", "true")
    const items = Array.from(
      popup.querySelectorAll<HTMLElement>("[role^=menuitem]:not(:disabled)")
    ).filter((item) => item.closest("[role=menu]") === popup)
    items.at(last ? -1 : 0)?.focus({ preventScroll: true })
  }
  popup.addEventListener(
    "beforetoggle",
    (e) => {
      if ((e as ToggleEvent).newState === "closed") {
        button.setAttribute("aria-expanded", "false")
        if (popup.contains(document.activeElement))
          button.focus({ preventScroll: true })
      }
    },
    { signal }
  )
  window.addEventListener("resize", position, { signal })
  document.addEventListener(
    "scroll",
    () => {
      if (popup.matches(":popover-open")) position()
    },
    { signal, capture: true }
  )
  button.addEventListener(
    "click",
    (event) => {
      event.preventDefault()
      if (popup.matches(":popover-open")) return popup.hidePopover()
      point = undefined
      open()
    },
    { signal }
  )

  button.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault()
        open(event.key === "ArrowUp")
      }
    },
    { signal }
  )
  popup.addEventListener("keydown", (e) => menuKeys(e, popup), { signal })
  popup.addEventListener(
    "click",
    (event) => {
      if ((event.target as Element).closest("[role=menuitem]"))
        popup.hidePopover()
    },
    { signal }
  )
  return () => ctrl.abort()
}
