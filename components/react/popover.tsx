"use client"

import * as React from "react"
import { Button } from "./button"
import css from "../styles/popover.css?raw"
import { connect } from "../core/popover"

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
