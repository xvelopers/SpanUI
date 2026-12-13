export function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  function place(
    button: HTMLElement,
    popup: HTMLElement,
    point?: { x: number; y: number }
  ) {
    const rect = button.getBoundingClientRect()
    const width = popup.offsetWidth
    const height = popup.offsetHeight
    const x = point?.x ?? rect.left + (rect.width - width) / 2
    const below = point?.y ?? rect.bottom + 5
    const above = (point?.y ?? rect.top) - height - 5
    popup.style.left = Math.max(6, Math.min(innerWidth - width - 6, x)) + "px"
    popup.dataset.side =
      below + height > innerHeight - 6 && above >= 6 ? "top" : "bottom"
    popup.style.top =
      Math.max(
        6,
        Math.min(
          innerHeight - height - 6,
          below + height > innerHeight - 6 && above >= 6 ? above : below
        )
      ) + "px"
  }
  const calendar = root.querySelector<HTMLElement>("[data-calendar]")!
  const input = root.querySelector<HTMLInputElement>("input")!
  const locale = root.lang || undefined
  const trigger = root.querySelector<HTMLButtonElement>("[data-trigger]")!
  const placeholder = trigger.textContent
  function updateLabel() {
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
      place(trigger, calendar)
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
  const resize = new ResizeObserver(() => {
    if (calendar.matches(":popover-open")) place(trigger, calendar)
  })
  resize.observe(calendar)
  window.addEventListener("resize", () => place(trigger, calendar), { signal })
  return () => {
    resize.disconnect()
    controller.abort()
  }
}
