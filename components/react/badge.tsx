import * as React from "react"
import css from "../styles/badge.css?raw"

type BadgeProps = React.ComponentProps<"span"> & {
  variant?:
    | "default"
    | "secondary"
    | "success"
    | "warning"
    | "info"
    | "pending"
    | "destructive"
    | "outline"
    | "ghost"
    | "link"
}

export function Badge({
  variant = "default",
  className = "",
  ...props
}: BadgeProps) {
  return (
    <>
      <style href="native-badge" precedence="components">
        {css}
      </style>
      <span
        data-variant={variant}
        {...props}
        className={`ui-badge ${className}`}
        data-slot="badge"
      />
    </>
  )
}
