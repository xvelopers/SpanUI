import * as React from "react"
import css from "../styles/button-group.css?raw"

type Props = React.ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
}
export function ButtonGroup({
  orientation = "horizontal",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-button-group" precedence="components">
        {css}
      </style>
      <div
        role="group"
        data-orientation={orientation}
        {...props}
        className={`ui-button-group ${className}`}
        data-slot="button-group"
      />
    </>
  )
}
