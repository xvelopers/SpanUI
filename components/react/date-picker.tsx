"use client"

import * as React from "react"
import { Calendar } from "./calendar"

const css = /* CSS */ `
.ui-date-picker [popover] {
  position: fixed;
  inset: auto;
  margin: 0;
  max-height: calc(100dvh - 12px);
  max-width: calc(100vw - 12px);
  box-shadow: 0 4px 12px #0002;
}
.ui-date-picker [data-trigger] {
  width: 214px;
  max-width: 100%;
  height: 32px;
  font-weight: 400;
  justify-content: space-between;
  text-align: start;
  padding: 0 10px;
  border-color: var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: var(--radius, 0.625rem);
}
.ui-date-picker [data-trigger]::after {
  content: "";
  flex: 0 0 1rem;
  height: 1rem;
  background: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  mask: var(--calendar-chevron) center / contain no-repeat;
}

@media (prefers-reduced-motion: no-preference) {
  .ui-date-picker [popover] {
    opacity: 0;
    transform: translate(var(--shift-x, 0px), var(--shift-y, -6px)) scale(0.95);
    transform-origin: center top;
    transition:
      opacity 130ms ease-out,
      transform 150ms cubic-bezier(0.16, 1, 0.3, 1),
      display 150ms allow-discrete,
      overlay 150ms allow-discrete;
  }
  .ui-date-picker [popover][data-side="top"] {
    --shift-y: 6px;
    transform-origin: center bottom;
  }
  .ui-date-picker [popover][data-side="left"] {
    --shift-x: 6px;
    --shift-y: 0px;
    transform-origin: right center;
  }
  .ui-date-picker [popover][data-side="right"] {
    --shift-x: -6px;
    --shift-y: 0px;
    transform-origin: left center;
  }
  .ui-date-picker [popover][data-side="center"] {
    --shift-y: 0px;
  }
  .ui-date-picker [popover]:not(:popover-open) {
    pointer-events: none;
  }
  .ui-date-picker [popover]:popover-open {
    opacity: 1;
    transform: none;
  }
  @starting-style {
    .ui-date-picker [popover]:popover-open {
      opacity: 0;
      transform: translate(var(--shift-x, 0px), var(--shift-y, -6px))
        scale(0.95);
    }
  }
}

.ui-date-picker [data-placeholder] {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
`
function setup(root: HTMLDivElement) {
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
export function DatePicker({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-date-picker" precedence="components">
        {css}
      </style>
      <Calendar
        {...props}
        className={`ui-date-picker ${className}`}
        data-slot="date-picker"
        ref={root}
      />
    </>
  )
}
