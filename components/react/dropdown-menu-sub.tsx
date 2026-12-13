import * as React from "react"
export function DropdownMenuSub({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style
        href="native-dropdown-menu-sub"
        precedence="components"
      >{`.ui-dropdown-menu-sub {min-width:0}`}</style>
      <div
        {...props}
        className={`ui-dropdown-menu-sub ${className}`}
        data-slot="dropdown-menu-sub"
      />
    </>
  )
}
