import * as React from "react"
import css from "../styles/field.css?raw"

type Props = React.ComponentProps<"div"> & {
  orientation?: "vertical" | "horizontal" | "responsive"
}
export function Field({
  orientation = "vertical",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-field" precedence="components">
        {css}
      </style>
      <div
        role="group"
        data-orientation={orientation}
        {...props}
        className={`ui-field ${className}`}
        data-slot="field"
      />
    </>
  )
}
