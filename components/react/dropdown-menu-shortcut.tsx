import * as React from "react"
import css from "../styles/dropdown-menu-shortcut.css?raw"

export function DropdownMenuShortcut({
  className = "",
  ...props
}: React.ComponentProps<"kbd">) {
  return (
    <>
      <style href="native-dropdown-menu-shortcut" precedence="components">
        {css}
      </style>
      <kbd
        {...props}
        className={`ui-dropdown-menu-shortcut ${className}`}
        data-slot="dropdown-menu-shortcut"
      />
    </>
  )
}
