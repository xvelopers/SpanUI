import * as React from "react"
import css from "../styles/dropdown-menu-group.css?raw"

export function DropdownMenuGroup({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style href="native-dropdown-menu-group" precedence="components">
        {css}
      </style>
      <div
        role="group"
        {...props}
        className={`ui-dropdown-menu-group ${className}`}
        data-slot="dropdown-menu-group"
      />
    </>
  )
}
