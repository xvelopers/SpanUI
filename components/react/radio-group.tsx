import * as React from "react"
import css from "../styles/radio-group.css?raw"

type Props = React.ComponentProps<"div"> & {
  orientation?: "vertical" | "horizontal"
}
export function RadioGroup({
  orientation = "vertical",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-radio-group" precedence="components">
        {css}
      </style>
      <div
        role="radiogroup"
        data-orientation={orientation}
        {...props}
        className={`ui-radio-group ${className}`}
        data-slot="radio-group"
      />
    </>
  )
}
