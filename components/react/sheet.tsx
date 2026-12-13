"use client"

import { XIcon } from "./icons"

import * as React from "react"
import { Button } from "./button"

const css = /* CSS */ `
.ui-sheet-panel {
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
.ui-sheet-panel[open] {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.ui-sheet-panel::backdrop {
  background: rgb(0 0 0 / 0.1);
  backdrop-filter: blur(2px);
}
.ui-sheet-panel h2 {
  margin: 0;
  font: inherit;
  font-size: 1rem;
  font-weight: 500;
  padding-inline-end: 1rem;
}
.ui-sheet-panel p {
  margin: 4px 0 0;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-sheet-panel form {
  display: grid;
  gap: 1rem;
}
.ui-sheet-panel label {
  display: grid;
  gap: 6px;
  font-weight: 500;
}
.ui-sheet-panel footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: auto;
  flex-wrap: wrap;
}
.ui-sheet-panel .close {
  position: absolute;
  inset: 8px 8px auto auto;
  min-width: 24px;
  height: 24px;
  padding: 0;
  background: transparent;
  border: 0;
  font-size: 1.25rem;
}
.ui-sheet-panel {
  border-radius: 0;
  max-height: 100dvh;
  margin: 0;
}
.ui-sheet-panel[data-side="left"],
.ui-sheet-panel[data-side="right"] {
  height: 100dvh;
  width: min(75%, 24rem);
  inset: 0 auto 0 0;
  --x: -100%;
}
.ui-sheet-panel[data-side="right"] {
  inset: 0 0 0 auto;
  --x: 100%;
}
.ui-sheet-panel[data-side="top"],
.ui-sheet-panel[data-side="bottom"] {
  width: 100%;
  inset: 0 0 auto;
  max-height: 90dvh;
  --y: -100%;
}
.ui-sheet-panel[data-side="bottom"] {
  inset: auto 0 0;
  --y: 100%;
}
@media (prefers-reduced-motion: no-preference) {
  .ui-sheet-panel,
  .ui-sheet-panel::backdrop {
    opacity: 0;
    transition:
      opacity 260ms ease,
      transform 260ms cubic-bezier(0.32, 0.72, 0, 1);
    transition-property: opacity, transform, display, overlay;
    transition-behavior: allow-discrete;
  }
  .ui-sheet-panel {
    transform: translate(var(--x, 0), var(--y, 0));
  }
  .ui-sheet-panel:not([open]),
  .ui-sheet-panel:not([open])::backdrop {
    pointer-events: none;
  }
  .ui-sheet-panel[open],
  .ui-sheet-panel[open]::backdrop {
    opacity: 1;
    transform: none;
  }
  @starting-style {
    .ui-sheet-panel[open],
    .ui-sheet-panel[open]::backdrop {
      opacity: 0;
    }
    .ui-sheet-panel[open] {
      transform: translate(var(--x, 0), var(--y, 0));
    }
  }
}

.ui-sheet-panel form {
  flex: 1;
  align-content: stretch;
  grid-template-rows: auto auto 1fr;
  gap: 24px;
}
.ui-sheet-panel label {
  gap: 12px;
}
.ui-sheet-panel footer {
  flex-direction: column;
}

`
type Side = "top" | "bottom" | "left" | "right"

type Props = {
  trigger: React.ReactNode
  title: string
  description?: string
  children: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onClose?: (value: string) => void
  disabled?: boolean
  side?: Side
}
export function Sheet({
  trigger,
  title,
  description,
  children,
  open,
  onOpenChange,
  onClose,
  disabled,
  side = "right",
}: Props) {
  const ref = React.useRef<HTMLDialogElement>(null)
  const id = React.useId()
  function show() {
    if (ref.current) {
      ref.current.returnValue = ""
      ref.current.showModal()
    }
  }
  React.useEffect(() => {
    if (open === true) show()
    else if (open === false) ref.current?.close()
  }, [open])
  return (
    <>
      <style href="native-sheet" precedence="components">
        {css}
      </style>
      <Button
        variant="outline"
        className="ui-sheet"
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
        className="ui-sheet-panel"
        data-side={side}
        aria-labelledby={id}
        aria-describedby={description ? id + "-desc" : undefined}
        ref={ref}
        onClose={(e) => {
          onOpenChange?.(false)
          onClose?.(e.currentTarget.returnValue)
        }}
      >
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
