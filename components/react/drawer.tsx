"use client"

import { XIcon } from "./icons"

import * as React from "react"
import { Button } from "./button"

const css = /* CSS */ `
.ui-drawer-panel {
  box-sizing: border-box;
  position: fixed;
  max-height: calc(100dvh - 2rem);
  width: min(24rem, 100% - 2rem);
  max-width: 100%;
  margin: auto;
  padding: 1rem;
  background: var(--background, light-dark(#fff, #0a0a0a));
  color: var(--foreground, light-dark(#000, #fafafa));
  border: 0;
  border-radius: calc(var(--radius, 0.625rem) * 1.4);
  box-shadow:
    0 0 0 1px #8883,
    0 8px 24px #0002;
  font: inherit;
  font-size: 0.875rem;
  line-height: 1.25rem;
  overflow: auto;
  overscroll-behavior: contain;
}
.ui-drawer-panel[open] {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.ui-drawer-panel::backdrop {
  background: rgb(0 0 0 / 0.1);
  backdrop-filter: blur(2px);
}
.ui-drawer-panel h2 {
  margin: 0;
  font: inherit;
  font-size: 1rem;
  font-weight: 500;
  padding-inline-end: 1rem;
}
.ui-drawer-panel p {
  margin: 4px 0 0;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-drawer-panel form {
  display: grid;
  gap: 1rem;
}
.ui-drawer-panel label {
  display: grid;
  gap: 6px;
  font-weight: 500;
}
.ui-drawer-panel footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: auto;
  flex-wrap: wrap;
}
.ui-drawer-panel .close {
  position: absolute;
  inset: 8px 8px auto auto;
  min-width: 24px;
  height: 24px;
  padding: 0;
  background: transparent;
  border: 0;
  font-size: 1.25rem;
}
.ui-drawer-panel {
  border-radius: 0;
  max-height: 100dvh;
  margin: 0;
}
.ui-drawer-panel[data-side="left"],
.ui-drawer-panel[data-side="right"] {
  height: 100dvh;
  width: min(75%, 24rem);
  inset: 0 auto 0 0;
  --x: -100%;
}
.ui-drawer-panel[data-side="right"] {
  inset: 0 0 0 auto;
  --x: 100%;
}
.ui-drawer-panel[data-side="top"],
.ui-drawer-panel[data-side="bottom"] {
  width: 100%;
  inset: 0 0 auto;
  max-height: 90dvh;
  --y: -100%;
}
.ui-drawer-panel[data-side="bottom"] {
  inset: auto 0 0;
  --y: 100%;
}
.ui-drawer-panel[data-side="bottom"] {
  border-radius: 16px 16px 0 0;
}
.ui-drawer-panel .handle {
  touch-action: none;
  width: 5rem;
  height: 6px;
  flex-shrink: 0;
  margin-inline: auto;
  border-radius: 999px;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  cursor: grab;
}
@media (prefers-reduced-motion: no-preference) {
  .ui-drawer-panel,
  .ui-drawer-panel::backdrop {
    opacity: 0;
    transition:
      opacity 260ms ease,
      transform 260ms cubic-bezier(0.32, 0.72, 0, 1);
    transition-property: opacity, transform, display, overlay;
    transition-behavior: allow-discrete;
  }
  .ui-drawer-panel {
    transform: translate(var(--x, 0), var(--y, 0));
  }
  .ui-drawer-panel:not([open]),
  .ui-drawer-panel:not([open])::backdrop {
    pointer-events: none;
  }
  .ui-drawer-panel[open],
  .ui-drawer-panel[open]::backdrop {
    opacity: 1;
    transform: none;
  }
  @starting-style {
    .ui-drawer-panel[open],
    .ui-drawer-panel[open]::backdrop {
      opacity: 0;
    }
    .ui-drawer-panel[open] {
      transform: translate(var(--x, 0), var(--y, 0));
    }
  }
}

.ui-button.ui-drawer {
  background: var(--muted, light-dark(#f5f5f5, #262626));
  border-color: transparent;
  border-radius: 24px;
  padding-inline: 12px;
}
`
type Side = "top" | "bottom" | "left" | "right"
function drag(event: React.PointerEvent) {
  const handle = event.currentTarget as HTMLElement
  const dialog = handle.closest("dialog")!
  handle.setPointerCapture(event.pointerId)
  const side = dialog.dataset.side
  const horizontal = side === "left" || side === "right"
  const sign = side === "left" || side === "top" ? -1 : 1
  let distance = 0
  handle.onpointermove = (e) => {
    distance = Math.max(
      0,
      sign *
        (horizontal ? e.clientX - event.clientX : e.clientY - event.clientY)
    )
    dialog.style.translate = horizontal
      ? sign * distance + "px 0"
      : "0 " + sign * distance + "px"
  }
  handle.onlostpointercapture = () => {
    handle.onpointermove = null
    dialog.style.translate = ""
    if (distance > 60) dialog.close("cancel")
  }
}
type Props = {
  trigger: React.ReactNode
  title: string
  description?: string
  children: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onClose?: (value: string) => void
  disabled?: boolean
  modal?: boolean
  side?: Side
}
export function Drawer({
  trigger,
  title,
  description,
  children,
  open,
  onOpenChange,
  onClose,
  disabled,
  modal = true,
  side = "bottom",
}: Props) {
  const ref = React.useRef<HTMLDialogElement>(null)
  const id = React.useId()
  function show() {
    if (ref.current) {
      ref.current.returnValue = ""
      if (modal) ref.current.showModal()
      else ref.current.show()
    }
  }
  React.useEffect(() => {
    if (open === true) show()
    else if (open === false) ref.current?.close()
  }, [open])
  return (
    <>
      <style href="native-drawer" precedence="components">
        {css}
      </style>
      <Button
        variant="outline"
        className="ui-drawer"
        aria-haspopup="dialog"
        disabled={disabled}
        onClick={() => {
          if (open === undefined) show()
          onOpenChange?.(true)
        }}
      >
        {trigger}
      </Button>
      <dialog
        className="ui-drawer-panel"
        data-side={side}
        aria-labelledby={id}
        aria-describedby={description ? id + "-desc" : undefined}
        ref={ref}
        onClose={(e) => {
          onOpenChange?.(false)
          onClose?.(e.currentTarget.returnValue)
        }}
      >
        <div className="handle" aria-hidden="true" onPointerDown={drag} />
        <header>
          <h2 id={id}>{title}</h2>
          {description && <p id={id + "-desc"}>{description}</p>}
        </header>
        {children}
        <Button
          variant="ghost"
          size="icon-xs"
          className="close"
          aria-label="Close"
          onClick={() => ref.current?.close("cancel")}
        >
          <XIcon />
        </Button>
      </dialog>
    </>
  )
}
