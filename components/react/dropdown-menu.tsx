"use client"

import * as React from "react"
import { Button } from "./button"

const css = /* CSS */ `
.ui-dropdown-menu-panel {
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
  padding: 4px;
  background: var(--card, light-dark(white, #171717));
  color: var(--foreground, light-dark(#000, #fafafa));
  font: inherit;
  font-size: 0.875rem;
  line-height: 1.25rem;
  width: 10rem;
  box-shadow:
    0 0 0 1px #8883,
    0 4px 10px -2px #0002;
}
.ui-dropdown-menu-panel strong {
  font-weight: 500;
}
.ui-dropdown-menu-panel p {
  margin: 4px 0;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-dropdown-menu-panel strong,
.ui-dropdown-menu-panel [role^="menuitem"] {
  display: flex;
  width: 100%;
  box-sizing: border-box;
  align-items: center;
  text-align: start;
  padding: 4px 6px;
}
.ui-dropdown-menu-panel hr {
  border: 0;
  border-top: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  margin: 4px -4px;
}
.ui-dropdown-menu-panel [role^="menuitem"] {
  font: inherit;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
}
.ui-dropdown-menu-panel [role^="menuitem"]:is(:focus, :hover) {
  outline: 0;
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-dropdown-menu-panel [role^="menuitem"]:disabled {
  opacity: 0.5;
}

.ui-dropdown-menu-panel strong {
  font-size: 0.75rem;
  line-height: 1rem;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-dropdown-menu-panel [role^="menuitem"] {
  gap: 8px;
}
.ui-dropdown-menu-panel kbd {
  margin-inline-start: auto;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font: inherit;
  font-size: 0.75rem;
  letter-spacing: 0.08em;
}

@media (prefers-reduced-motion: no-preference) {
  .ui-dropdown-menu-panel {
    opacity: 0;
    transform: translate(var(--shift-x, 0px), var(--shift-y, -6px)) scale(0.95);
    transform-origin: center top;
    transition:
      opacity 130ms ease-out,
      transform 150ms cubic-bezier(0.16, 1, 0.3, 1),
      display 150ms allow-discrete,
      overlay 150ms allow-discrete;
  }
  .ui-dropdown-menu-panel[data-side="top"] {
    --shift-y: 6px;
    transform-origin: center bottom;
  }
  .ui-dropdown-menu-panel[data-side="left"] {
    --shift-x: 6px;
    --shift-y: 0px;
    transform-origin: right center;
  }
  .ui-dropdown-menu-panel[data-side="right"] {
    --shift-x: -6px;
    --shift-y: 0px;
    transform-origin: left center;
  }
  .ui-dropdown-menu-panel[data-side="center"] {
    --shift-y: 0px;
  }
  .ui-dropdown-menu-panel:not(:popover-open) {
    pointer-events: none;
  }
  .ui-dropdown-menu-panel:popover-open {
    opacity: 1;
    transform: none;
  }
  @starting-style {
    .ui-dropdown-menu-panel:popover-open {
      opacity: 0;
      transform: translate(var(--shift-x, 0px), var(--shift-y, -6px))
        scale(0.95);
    }
  }
}

.ui-dropdown-menu-panel [aria-expanded="true"] {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-dropdown-menu-panel [aria-haspopup="menu"] kbd {
  font-size: 18px;
  line-height: 16px;
  color: inherit;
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
function connect(button: HTMLButtonElement, popup: HTMLElement) {
  const ctrl = new AbortController()
  const { signal } = ctrl
  let point: { x: number; y: number } | undefined
  const positions: Array<() => void> = []
  for (const child of popup.querySelectorAll<HTMLElement>(
    "[role=menu][popover]"
  )) {
    const parent = child?.previousElementSibling as HTMLElement | null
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
export function DropdownMenu({
  trigger,
  children,
  disabled,
  size,
  "aria-label": label,
}: {
  size?: React.ComponentProps<typeof Button>["size"]
  "aria-label"?: string
  trigger?: React.ReactNode
  children: React.ReactNode
  disabled?: boolean
}) {
  const popup = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const items = React.Children.toArray(children)
  const first = trigger === undefined ? items.shift() : undefined
  const target = {
    "aria-controls": id,
    popoverTarget: id,
    ...(size && { size }),
    ...(label && { "aria-label": label }),
    ...(disabled && { disabled }),
  }
  // Attach before paint so the first arrow key can open the menu.
  React.useLayoutEffect(() => {
    const panel = popup.current!
    const button = panel.previousElementSibling
    if (button instanceof HTMLButtonElement) return connect(button, panel)
  }, [React.isValidElement(first) ? first.type : null])

  return (
    <>
      <style href="native-dropdown-menu" precedence="components">
        {css}
      </style>
      {React.isValidElement<React.ComponentProps<typeof Button>>(first) ? (
        React.cloneElement(first, target)
      ) : (
        <Button
          variant="outline"
          className="ui-dropdown-menu"
          aria-expanded="false"
          {...target}
          aria-haspopup="menu"
        >
          {trigger}
        </Button>
      )}
      <div
        id={id}
        role="menu"
        ref={popup}
        popover="auto"
        className="ui-dropdown-menu-panel"
      >
        {items}
      </div>
    </>
  )
}
