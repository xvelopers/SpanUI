import { place } from "./placement"

export function connect(
  button: HTMLButtonElement,
  popup: HTMLElement,
  side: "top" | "bottom",
  gap: number
) {
  const ctrl = new AbortController()
  const { signal } = ctrl
  let point: { x: number; y: number } | undefined
  function position() {
    place(button, popup, point, side, gap)
  }
  function open() {
    if (!popup.matches(":popover-open")) popup.showPopover()
    position()
    button.setAttribute("aria-expanded", "true")
  }
  popup.addEventListener(
    "beforetoggle",
    (e) => {
      if ((e as ToggleEvent).newState === "closed") {
        button.setAttribute("aria-expanded", "false")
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
  let timer = 0
  function schedule(visible: boolean) {
    clearTimeout(timer)
    timer = window.setTimeout(
      () => (visible ? open() : popup.hidePopover()),
      visible ? 180 : 120
    )
  }
  for (const el of [button, popup]) {
    el.addEventListener("pointerenter", () => schedule(true), { signal })
    el.addEventListener("pointerleave", () => schedule(false), { signal })
    el.addEventListener("focusin", () => schedule(true), { signal })
    el.addEventListener("focusout", () => schedule(false), { signal })
  }
  signal.addEventListener("abort", () => clearTimeout(timer))

  return () => ctrl.abort()
}
