import * as React from "react"
export function DropdownMenuSeparator({
  className = "",
  ...props
}: React.ComponentProps<"hr">) {
  return (
    <>
      <style
        href="native-dropdown-menu-separator"
        precedence="components"
      >{`.ui-dropdown-menu-separator {pointer-events:none}`}</style>
      <hr
        {...props}
        className={`ui-dropdown-menu-separator ${className}`}
        data-slot="dropdown-menu-separator"
      />
    </>
  )
}
