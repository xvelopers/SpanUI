import * as React from "react"
import css from "../styles/item.css?raw"

type Props = React.ComponentProps<"div"> & {
  variant?: "default" | "outline" | "muted"
  size?: "default" | "sm" | "xs"
}
export function Item({
  variant = "default",
  size = "default",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-item" precedence="components">
        {css}
      </style>
      <div
        data-variant={variant}
        data-size={size}
        {...props}
        className={`ui-item ${className}`}
        data-slot="item"
      />
    </>
  )
}
