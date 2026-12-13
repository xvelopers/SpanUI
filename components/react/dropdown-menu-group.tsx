import * as React from "react"
export function DropdownMenuGroup({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style
        href="native-dropdown-menu-group"
        precedence="components"
      >{`.ui-dropdown-menu-group {min-width:0}`}</style>
      <div
        role="group"
        {...props}
        className={`ui-dropdown-menu-group ${className}`}
        data-slot="dropdown-menu-group"
      />
    </>
  )
}
