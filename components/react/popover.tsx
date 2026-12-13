"use client"

import * as React from "react"
import { Button } from "./button"

const css = /* CSS */ `
.ui-popover-panel {
  position: fixed;
  inset: auto;
  box-sizing: border-box;
  margin: 0;
  max-height: calc(100dvh - 12px);
  max-width: calc(100vw - 12px);
  overflow: auto;
  overscroll-behavior: contain;
  border: 0;
  border-radius: var(--radius, 0.625rem);
  padding: 16px;
  background: var(--card, light-dark(white, #171717));
  color: var(--foreground, light-dark(#000, #fafafa));
  font: inherit;
  font-size: 0.875rem;
  line-height: 1.25rem;
  width: 20rem;
  box-shadow:
    0 0 0 1px #8883,
    0 4px 10px -2px #0002;
}
.ui-popover-panel strong {
  font-weight: 500;
}
.ui-popover-panel p {
  margin: 4px 0;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-popover-panel label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
}
.ui-popover-panel input { min-width: 0; }

@media (prefers-reduced-motion: no-preference) {
  .ui-popover-panel {
    opacity: 0;
    transform: translate(var(--shift-x, 0px), var(--shift-y, -6px)) scale(0.95);
    transform-origin: center top;
    transition:
      opacity 130ms ease-out,
      transform 150ms cubic-bezier(0.16, 1, 0.3, 1),
      display 150ms allow-discrete,
      overlay 150ms allow-discrete;
  }
  .ui-popover-panel[data-side="top"] {
    --shift-y: 6px;
    transform-origin: center bottom;
  }
  .ui-popover-panel[data-side="left"] {
    --shift-x: 6px;
    --shift-y: 0px;
    transform-origin: right center;
  }
  .ui-popover-panel[data-side="right"] {
    --shift-x: -6px;
    --shift-y: 0px;
    transform-origin: left center;
  }
  .ui-popover-panel[data-side="center"] {
    --shift-y: 0px;
  }
  .ui-popover-panel:not(:popover-open) {
    pointer-events: none;
  }
  .ui-popover-panel:popover-open {
    opacity: 1;
    transform: none;
  }
  @starting-style {
    .ui-popover-panel:popover-open {
      opacity: 0;
      transform: translate(var(--shift-x, 0px), var(--shift-y, -6px))
        scale(0.95);
    }
  }
}
`
function place(
  button: HTMLElement,
  popup: HTMLElement,
  point?: { x: number; y: number }
) {
  const rect = button.getBoundingClientRect()
  const width = popup.offsetWidth
  const height = popup.offsetHeight
  const host = button.closest<HTMLElement>("[data-placement],[data-align]")
  const preferred = host?.dataset.placement
  const align = host?.dataset.align
  let side = preferred ?? "bottom"
  const x0 = point && !preferred ? point.x : rect.left
  const x1 = point && !preferred ? point.x : rect.right
  const y0 = point && !preferred ? point.y : rect.top
  const y1 = point && !preferred ? point.y : rect.bottom
  const gap = point && !preferred ? 0 : 4
  const avail = {
    top: y0,
    bottom: innerHeight - y1,
    left: x0,
    right: innerWidth - x1,
  }
  if (
    side === "top" &&
    avail.top < height + gap + 6 &&
    avail.bottom > avail.top
  )
    side = "bottom"
  else if (
    side === "bottom" &&
    avail.bottom < height + gap + 6 &&
    avail.top > avail.bottom
  )
    side = "top"
  else if (
    side === "left" &&
    avail.left < width + gap + 6 &&
    avail.right > avail.left
  )
    side = "right"
  else if (
    side === "right" &&
    avail.right < width + gap + 6 &&
    avail.left > avail.right
  )
    side = "left"
  let x =
    point && !preferred
      ? x0 + width > innerWidth - 6
        ? x0 - width
        : x0
      : align === "start"
        ? x0
        : align === "end"
          ? x1 - width
          : (x0 + x1 - width) / 2
  let y = side === "top" ? y0 - height - gap : y1 + gap
  if (side === "left" || side === "right") {
    x = side === "left" ? x0 - width - gap : x1 + gap
    y = (y0 + y1 - height) / 2
  }
  popup.dataset.side = side
  popup.style.left = Math.max(6, Math.min(innerWidth - width - 6, x)) + "px"
  popup.style.top = Math.max(6, Math.min(innerHeight - height - 6, y)) + "px"
}

function connect(button: HTMLButtonElement, popup: HTMLElement) {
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
export function Popover({
  trigger,
  children,
  disabled,
  size,
  "aria-label": label,
}: {
  size?: React.ComponentProps<typeof Button>["size"]
  "aria-label"?: string
  trigger: React.ReactNode
  children: React.ReactNode
  disabled?: boolean
}) {
  const button = React.useRef<HTMLButtonElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  React.useEffect(() => connect(button.current!, popup.current!), [])
  return (
    <>
      <style href="native-popover" precedence="components">
        {css}
      </style>
      <Button
        variant="outline"
        size={size}
        aria-label={label}
        className="ui-popover"
        disabled={disabled}
        ref={button}
        aria-expanded="false"
        aria-controls={id}
        popoverTarget={id}
      >
        {trigger}
      </Button>
      <div
        id={id}
        role="dialog"
        ref={popup}
        popover="auto"
        className="ui-popover-panel"
      >
        {children}
      </div>
    </>
  )
}
