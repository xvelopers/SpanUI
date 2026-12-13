"use client"

import * as React from "react"
import css from "../styles/checkbox.css?raw"

type CheckboxProps = Omit<React.ComponentProps<"input">, "type" | "size"> & {
  indeterminate?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export function Checkbox({
  indeterminate = false,
  ref,
  className = "",
  onChange,
  onCheckedChange,
  ...props
}: CheckboxProps) {
  return (
    <>
      <style href="native-checkbox" precedence="components">
        {css}
      </style>
      <input
        {...props}
        type="checkbox"
        data-slot="checkbox"
        className={`ui-checkbox ${className}`}
        ref={(node) => {
          if (node) node.indeterminate = indeterminate
          if (typeof ref === "function") return ref(node)
          if (ref) ref.current = node
        }}
        onChange={(event) => {
          onChange?.(event)
          onCheckedChange?.(event.currentTarget.checked)
        }}
      />
    </>
  )
}
