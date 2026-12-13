import * as React from "react"
import css from "../styles/field-description.css?raw"

export function FieldDescription({
  className = "",
  ...props
}: React.ComponentProps<"p">) {
  return (
    <>
      <style href="native-field-description" precedence="components">
        {css}
      </style>
      <p
        {...props}
        className={`ui-field-description ${className}`}
        data-slot="field-description"
      />
    </>
  )
}
