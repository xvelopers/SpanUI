import * as React from "react"
import css from "../styles/dropdown-menu-sub-content.css?raw"

export function DropdownMenuSubContent({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style href="native-dropdown-menu-sub-content" precedence="components">
        {css}
      </style>
      <div
        role="menu"
        popover="auto"
        {...props}
        className={`ui-dropdown-menu-sub-content ui-dropdown-menu-panel ${className}`}
        data-slot="dropdown-menu-sub-content"
      />
    </>
  )
}
