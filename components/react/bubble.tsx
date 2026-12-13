import * as React from "react"
import css from "../styles/bubble.css?raw"

type Props = React.ComponentProps<"div"> & {
  align?: "start" | "end"
  variant?: "default" | "muted" | "outline" | "ghost"
}
export function Bubble({
  align = "start",
  variant = "default",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-bubble" precedence="components">
        {css}
      </style>
      <div
        data-align={align}
        data-variant={variant}
        {...props}
        className={`ui-bubble ${className}`}
        data-slot="bubble"
      />
    </>
  )
}
