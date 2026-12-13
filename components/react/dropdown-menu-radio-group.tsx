"use client"
import * as React from "react"
import css from "../styles/dropdown-menu-radio-group.css?raw"

export function DropdownMenuRadioGroup({
  value,
  defaultValue,
  onValueChange,
  children,
  className = "",
  ...props
}: React.ComponentProps<"div"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}) {
  const [local, set] = React.useState(defaultValue)
  const selected = value ?? local
  return (
    <>
      <style href="native-dropdown-menu-radio-group" precedence="components">
        {css}
      </style>
      <div
        role="group"
        {...props}
        className={`ui-dropdown-menu-radio-group ${className}`}
        data-slot="dropdown-menu-radio-group"
      >
        {React.Children.map(children, (item) => {
          if (
            !React.isValidElement<React.ComponentProps<"button">>(item) ||
            item.props.role === "separator" ||
            item.props.value === undefined
          )
            return item
          const choice = String(item.props.value)
          return React.cloneElement(item, {
            "aria-checked": choice === selected,
            onClick: (e) => {
              item.props.onClick?.(e)
              if (!e.defaultPrevented) {
                set(choice)
                onValueChange?.(choice)
              }
            },
          })
        })}
      </div>
    </>
  )
}
