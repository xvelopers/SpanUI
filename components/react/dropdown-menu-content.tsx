import * as React from "react"
import css from "../styles/dropdown-menu-content.css?raw"

export function DropdownMenuContent({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style href="native-dropdown-menu-content" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-dropdown-menu-content ${className}`}
        data-slot="dropdown-menu-content"
      />
    </>
  )
}
