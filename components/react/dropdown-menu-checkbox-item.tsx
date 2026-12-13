"use client"
import * as React from "react"
export function DropdownMenuCheckboxItem({
  checked,
  defaultChecked = false,
  onCheckedChange,
  onClick,
  className = "",
  ...props
}: React.ComponentProps<"button"> & {
  onCheckedChange?: (value: boolean) => void
  checked?: boolean
  defaultChecked?: boolean
}) {
  const [local, set] = React.useState(defaultChecked)
  const active = checked ?? local
  return (
    <>
      <style
        href="native-dropdown-menu-checkbox-item"
        precedence="components"
      >{`.ui-dropdown-menu-checkbox-item {&::before{content:'✓';visibility:hidden;width:1em} &[aria-checked=true]::before{visibility:visible}}`}</style>
      <button
        type="button"
        role="menuitemcheckbox"
        tabIndex={-1}
        {...props}
        aria-checked={active}
        onClick={(e) => {
          onClick?.(e)
          if (!e.defaultPrevented) {
            set(!active)
            onCheckedChange?.(!active)
          }
        }}
        className={`ui-dropdown-menu-checkbox-item ${className}`}
        data-slot="dropdown-menu-checkbox-item"
      />
    </>
  )
}
