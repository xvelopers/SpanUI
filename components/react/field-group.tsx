import * as React from "react"
import css from "../styles/field-group.css?raw"

export function FieldGroup({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style href="native-field-group" precedence="components">
        {css}
      </style>
      <div
        role="group"
        {...props}
        className={`ui-field-group ${className}`}
        data-slot="field-group"
      />
    </>
  )
}
