"use client"

import * as React from "react"
import { Button } from "./button"
import css from "../styles/context-menu.css?raw"
import { connect } from "../core/context-menu"

export function ContextMenu({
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
  React.useEffect(() => connect(button.current!, popup.current!), [])
  return (
    <>
      <style href="native-context-menu" precedence="components">
        {css}
      </style>
      <Button
        variant="outline"
        className="ui-context-menu"
        disabled={disabled}
        ref={button}
        aria-expanded="false"
        aria-controls={id}
        aria-haspopup="menu"
      >
        {trigger}
      </Button>
      <div
        id={id}
        role="menu"
        ref={popup}
        popover="auto"
        className="ui-context-menu-panel"
      >
        {children}
      </div>
    </>
  )
}
