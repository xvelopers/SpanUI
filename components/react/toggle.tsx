"use client"

import * as React from "react"
import css from "../styles/toggle.css?raw"

type ToggleProps = React.ComponentProps<"button"> & {
  variant?: "default" | "outline"
  size?: "default" | "sm" | "lg"
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
}

export function Toggle({
  variant = "default",
  size = "default",
  pressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
  className = "",
  type = "button",
  ...props
}: ToggleProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultPressed)
  const active = pressed ?? uncontrolled
  return (
    <>
      <style href="native-toggle" precedence="components">
        {css}
      </style>
      <button
        {...props}
        type={type}
        className={`ui-toggle ${className}`}
        data-slot="toggle"
        data-variant={variant}
        data-size={size}
        aria-pressed={active}
        data-pressed={active ? "" : undefined}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          if (pressed === undefined) setUncontrolled(!active)
          onPressedChange?.(!active)
        }}
      />
    </>
  )
}
