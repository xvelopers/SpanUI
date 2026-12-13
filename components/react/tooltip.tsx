"use client"

import * as React from "react"
import { Button } from "./button"
import css from "../styles/tooltip.css?raw"
import { connect } from "../core/hover"

export function Tooltip({
  trigger,
  children,
  disabled,
}: {
  trigger: React.ReactNode
  children: React.ReactNode
  disabled?: boolean
}) {
  const button = React.useRef<HTMLButtonElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  React.useEffect(() => connect(button.current!, popup.current!, "top", 6), [])
  return (
    <>
      <style href="native-tooltip" precedence="components">
        {css}
      </style>
      <Button
        variant="outline"
        className="ui-tooltip"
        disabled={disabled}
        ref={button}
        aria-expanded="false"
        aria-describedby={id}
      >
        {trigger}
      </Button>
      <div
        id={id}
        role="tooltip"
        ref={popup}
        popover="auto"
        className="ui-tooltip-panel"
      >
        {children}
      </div>
    </>
  )
}
