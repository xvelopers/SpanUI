import * as React from "react"
import css from "../styles/dropdown-menu-radio-item.css?raw"

export function DropdownMenuRadioItem({
  className = "",
  ...props
}: React.ComponentProps<"button"> & { value: string }) {
  return (
    <>
      <style href="native-dropdown-menu-radio-item" precedence="components">
        {css}
      </style>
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
