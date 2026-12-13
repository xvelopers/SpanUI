import * as React from "react"
export function DropdownMenuShortcut({
  className = "",
  ...props
}: React.ComponentProps<"kbd">) {
  return (
    <>
      <style
        href="native-dropdown-menu-shortcut"
        precedence="components"
      >{`.ui-dropdown-menu-shortcut {white-space:nowrap}`}</style>
      <kbd
        {...props}
        className={`ui-dropdown-menu-shortcut ${className}`}
        data-slot="dropdown-menu-shortcut"
      />
    </>
  )
}
