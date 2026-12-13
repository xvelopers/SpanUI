"use client"

import * as React from "react"
import { Button } from "./button"
import css from "../styles/dropdown-menu.css?raw"
import { connect } from "../core/dropdown-menu"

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
