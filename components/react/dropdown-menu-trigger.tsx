import * as React from "react"
import { Button } from "./button"

const css = /* CSS */ `
.ui-dropdown-menu-trigger[aria-expanded=true] {background:var(--accent,light-dark(#f5f5f5,#262626))}
`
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
