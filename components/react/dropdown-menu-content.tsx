import * as React from "react"
export function DropdownMenuContent({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style
        href="native-dropdown-menu-content"
        precedence="components"
      >{`.ui-dropdown-menu-content {min-width:0}`}</style>
      <div
        {...props}
        className={`ui-dropdown-menu-content ${className}`}
        data-slot="dropdown-menu-content"
      />
    </>
  )
}
