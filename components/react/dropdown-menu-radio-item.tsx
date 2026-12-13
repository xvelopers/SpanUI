import * as React from "react"
export function DropdownMenuRadioItem({
  className = "",
  ...props
}: React.ComponentProps<"button"> & { value: string }) {
  return (
    <>
      <style
        href="native-dropdown-menu-radio-item"
        precedence="components"
      >{`.ui-dropdown-menu-radio-item {&::before{content:'●';visibility:hidden;width:1em} &[aria-checked=true]::before{visibility:visible}}`}</style>
      <button
        type="button"
        role="menuitemradio"
        tabIndex={-1}
        {...props}
        className={`ui-dropdown-menu-radio-item ${className}`}
        data-slot="dropdown-menu-radio-item"
      />
    </>
  )
}
