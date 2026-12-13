import * as React from "react"
import { Label } from "./label"
import css from "../styles/field-label.css?raw"

export function FieldLabel({
  className = "",
  ...props
}: React.ComponentProps<"label">) {
  return (
    <>
      <style href="native-field-label" precedence="components">
        {css}
      </style>
      <Label
        {...props}
        className={`ui-field-label ${className}`}
        data-slot="field-label"
      />
    </>
  )
}
