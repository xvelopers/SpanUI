import * as React from "react"
export function DropdownMenuLabel({
  className = "",
  ...props
}: React.ComponentProps<"strong">) {
  return (
    <>
      <style
        href="native-dropdown-menu-label"
        precedence="components"
      >{`.ui-dropdown-menu-label {overflow-wrap:anywhere}`}</style>
      <strong
        {...props}
        className={`ui-dropdown-menu-label ${className}`}
        data-slot="dropdown-menu-label"
      />
    </>
  )
}
