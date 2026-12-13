import * as React from "react"
import css from "../styles/dropdown-menu-label.css?raw"

export function DropdownMenuLabel({
  className = "",
  ...props
}: React.ComponentProps<"strong">) {
  return (
    <>
      <style href="native-dropdown-menu-label" precedence="components">
        {css}
      </style>
      <strong
        {...props}
        className={`ui-dropdown-menu-label ${className}`}
        data-slot="dropdown-menu-label"
      />
    </>
  )
}
