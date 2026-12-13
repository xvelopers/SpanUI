import * as React from "react"
import css from "../styles/dropdown-menu-sub-trigger.css?raw"

export function DropdownMenuSubTrigger({
  className = "",
  ...props
}: React.ComponentProps<"button">) {
  return (
    <>
      <style href="native-dropdown-menu-sub-trigger" precedence="components">
        {css}
      </style>
      <button
        role="menuitem"
        type="button"
        tabIndex={-1}
        aria-haspopup="menu"
        aria-expanded="false"
        {...props}
        className={`ui-dropdown-menu-sub-trigger ${className}`}
        data-slot="dropdown-menu-sub-trigger"
      />
    </>
  )
}
