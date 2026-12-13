"use client"

import { XIcon } from "./icons"

import * as React from "react"
import { Button } from "./button"
import css from "../styles/drawer.css?raw"
import { syncDialog } from "../core/dialog"
import { type Side, drag } from "../core/drawer"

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
  React.useEffect(() => syncDialog(ref.current, open, modal), [open])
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
          if (open === undefined) syncDialog(ref.current, true, modal)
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
