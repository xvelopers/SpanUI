import * as React from "react"
import css from "../styles/label.css?raw"

type LabelProps = React.ComponentProps<"label">

export function Label({ className = "", ...props }: LabelProps) {
  return (
    <>
      <style href="native-label" precedence="components">
        {css}
      </style>
      <label data-slot="label" {...props} className={`ui-label ${className}`} />
    </>
  )
}
