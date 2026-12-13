import * as React from "react"
import css from "../styles/separator.css?raw"

type SeparatorProps = React.ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
}

export function Separator({
  orientation = "horizontal",
  className = "",
  ...props
}: SeparatorProps) {
  return (
    <>
      <style href="native-separator" precedence="components">
        {css}
      </style>
      <div
        role="separator"
        aria-orientation={orientation}
        {...props}
        className={`ui-separator ${className}`}
        data-slot="separator"
      />
    </>
  )
}
