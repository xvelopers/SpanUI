"use client"

import * as React from "react"
import { Button } from "./button"
import css from "../styles/hover-card.css?raw"
import { connect } from "../core/hover"

export function HoverCard({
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
  React.useEffect(() => connect(button.current!, popup.current!, "bottom", 4), [])
  return (
    <>
      <style href="native-hover-card" precedence="components">
        {css}
      </style>
      <Button
        variant="ghost"
        className="ui-hover-card"
        disabled={disabled}
        ref={button}
        aria-expanded="false"
        aria-controls={id}
      >
        {trigger}
      </Button>
      <div
        id={id}
        role="region"
        ref={popup}
        popover="auto"
        className="ui-hover-card-panel"
      >
        {children}
      </div>
    </>
  )
}
