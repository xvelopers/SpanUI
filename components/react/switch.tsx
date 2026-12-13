"use client"

import * as React from "react"
import css from "../styles/switch.css?raw"

type SwitchProps = Omit<React.ComponentProps<"input">, "type" | "size"> & {
  size?: "default" | "sm"
  onCheckedChange?: (checked: boolean) => void
}

export function Switch({
  size = "default",
  className = "",
  onChange,
  onCheckedChange,
  ...props
}: SwitchProps) {
  return (
    <>
      <style href="native-switch" precedence="components">
        {css}
      </style>
      <input
        {...props}
        type="checkbox"
        role="switch"
        data-slot="switch"
        className={`ui-switch ${className}`}
        data-size={size}
        onChange={(event) => {
          onChange?.(event)
          onCheckedChange?.(event.currentTarget.checked)
        }}
      />
    </>
  )
}
