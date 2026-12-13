import * as React from "react"
import { Button } from "./button"
import css from "../styles/dropdown-menu-trigger.css?raw"

export function DropdownMenuTrigger({
  className = "",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <>
      <style href="native-dropdown-menu-trigger" precedence="components">
        {css}
      </style>
      <Button
        type="button"
        variant="outline"
        aria-haspopup="menu"
        aria-expanded="false"
        {...props}
        className={`ui-dropdown-menu ui-dropdown-menu-trigger ${className}`}
        data-slot="dropdown-menu-trigger"
      />
    </>
  )
}
