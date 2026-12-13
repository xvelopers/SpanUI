"use client"

import * as React from "react"
import { Button } from "./button"
import css from "../styles/alert-dialog.css?raw"
import { syncDialog } from "../core/dialog"

type Props = {
  trigger: React.ReactNode
  title: string
  description?: string
  children: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onClose?: (value: string) => void
  disabled?: boolean
}
export function AlertDialog({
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
      <style href="native-alert-dialog" precedence="components">
        {css}
      </style>
      <Button
        variant="outline"
        className="ui-alert-dialog"
        aria-haspopup="dialog"
        disabled={disabled}
        onClick={() => {
          if (open === undefined) syncDialog(ref.current, true)
          onOpenChange?.(true)
        }}
      >
        {trigger}
      </Button>
      <dialog
        className="ui-alert-dialog-panel"
        role="alertdialog"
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
      </dialog>
    </>
  )
}
