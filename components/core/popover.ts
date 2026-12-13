import { place } from "./placement"

export function connect(button: HTMLButtonElement, popup: HTMLElement) {
  const ctrl = new AbortController()
  const { signal } = ctrl
  let point: { x: number; y: number } | undefined
  function position() {
    place(button, popup, point)
  }
  function open() {
    if (!popup.matches(":popover-open")) popup.showPopover()
    position()
    button.setAttribute("aria-expanded", "true")
    popup
      .querySelector<HTMLElement>("input,button,select,textarea,a[href]")
      ?.focus({ preventScroll: true })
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

  return () => ctrl.abort()
}
