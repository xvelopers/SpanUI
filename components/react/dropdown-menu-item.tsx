import * as React from "react"
import css from "../styles/dropdown-menu-item.css?raw"

export function DropdownMenuItem({
  className = "",
  ...props
}: React.ComponentProps<"button">) {
  return (
    <>
      <style href="native-dropdown-menu-item" precedence="components">
        {css}
      </style>
      <button
        type="button"
        role="menuitem"
        tabIndex={-1}
        {...props}
        className={`ui-dropdown-menu-item ${className}`}
        data-slot="dropdown-menu-item"
      />
    </>
  )
}
