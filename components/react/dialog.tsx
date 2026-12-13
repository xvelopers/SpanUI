"use client"

import { XIcon } from "./icons"

import * as React from "react"
import { Button } from "./button"
import css from "../styles/dialog.css?raw"
import { syncDialog } from "../core/dialog"

type Props = {
  trigger?: React.ReactNode
  title: string
  description?: string
  children: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onClose?: (value: string) => void
  disabled?: boolean
}
export function Dialog({
  trigger,
  title,
  description,
  children,
  open,
  onOpenChange,
  onClose,
  disabled,
}: Props) {
  const ref = React.useRef<HTMLDialogElement>(null)
  const id = React.useId()
  React.useEffect(() => syncDialog(ref.current, open), [open])
  return (
    <>
      <style href="native-dialog" precedence="components">
        {css}
      </style>
      {trigger != null && (
        <Button
          variant="outline"
          className="ui-dialog"
          aria-haspopup="dialog"
          disabled={disabled}
          onClick={(event) => {
            // WebKit doesn't always focus a tapped button before showModal.
            event.currentTarget.focus({ preventScroll: true })
            if (open === undefined) syncDialog(ref.current, true)
            onOpenChange?.(true)
          }}
        >
          {trigger}
        </Button>
      )}
      <dialog
        className="ui-dialog-panel"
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
