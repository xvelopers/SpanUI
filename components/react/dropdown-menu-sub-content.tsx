import * as React from "react"
export function DropdownMenuSubContent({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style
        href="native-dropdown-menu-sub-content"
        precedence="components"
      >{`.ui-dropdown-menu-sub-content {min-width:0}`}</style>
      <div
        role="menu"
        popover="auto"
        {...props}
        className={`ui-dropdown-menu-sub-content ui-dropdown-menu-panel ${className}`}
        data-slot="dropdown-menu-sub-content"
      />
    </>
  )
}
