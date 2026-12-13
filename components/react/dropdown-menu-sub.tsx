import * as React from "react"
import css from "../styles/dropdown-menu-sub.css?raw"

export function DropdownMenuSub({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style href="native-dropdown-menu-sub" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-dropdown-menu-sub ${className}`}
        data-slot="dropdown-menu-sub"
      />
    </>
  )
}
