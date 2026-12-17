import { place } from "./placement"

export function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const calendar = root.querySelector<HTMLElement>("[data-calendar]")!
  const input = root.querySelector<HTMLInputElement>("input")!
  const locale = root.lang || undefined
  const trigger = root.querySelector<HTMLButtonElement>("[data-trigger]")!
  const anchor = input.type === "date" ? input : trigger
  const position = () => {
    if (calendar.matches(":popover-open")) place(anchor, calendar)
  }
  const placeholder = trigger.textContent
  function updateLabel() {
    if (input.type === "date") return
    trigger.toggleAttribute("data-placeholder", !input.value)
    trigger.textContent = input.value
      ? new Date(input.value + "T12:00").toLocaleDateString(locale, {
          dateStyle: "long",
        })
      : placeholder
  }
  updateLabel()
  trigger.addEventListener(
    "click",
    () => {
      calendar.showPopover()
      trigger.setAttribute("aria-expanded", "true")
      position()
      calendar
        .querySelector<HTMLButtonElement>('[tabindex="0"]')
        ?.focus({ preventScroll: true })
    },
    { signal }
  )
  calendar.addEventListener(
    "beforetoggle",
    (e) => {
      if ((e as ToggleEvent).newState === "closed")
        trigger.setAttribute("aria-expanded", "false")
    },
    { signal }
  )
  input.addEventListener(
    "change",
    () => {
      updateLabel()
      if (calendar.matches(":popover-open")) {
        calendar.hidePopover()
        trigger.focus()
      }
    },
    { signal }
  )
  const resize = new ResizeObserver(position)
  resize.observe(calendar)
  window.addEventListener("resize", position, { signal })
  document.addEventListener("scroll", position, { signal, capture: true })
  return () => {
    resize.disconnect()
    controller.abort()
  }
}
