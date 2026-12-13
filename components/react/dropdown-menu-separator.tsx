import * as React from "react"
import css from "../styles/dropdown-menu-separator.css?raw"

export function DropdownMenuSeparator({
  className = "",
  ...props
}: React.ComponentProps<"hr">) {
  return (
    <>
      <style href="native-dropdown-menu-separator" precedence="components">
        {css}
      </style>
      <hr
        {...props}
        className={`ui-dropdown-menu-separator ${className}`}
        data-slot="dropdown-menu-separator"
      />
    </>
  )
}
