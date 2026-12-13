import * as React from "react"
import css from "../styles/field-error.css?raw"

export function FieldError({
  className = "",
  ...props
}: React.ComponentProps<"p">) {
  return (
    <>
      <style href="native-field-error" precedence="components">
        {css}
      </style>
      <p
        role="alert"
        aria-atomic="true"
        {...props}
        className={`ui-field-error ${className}`}
        data-slot="field-error"
      />
    </>
  )
}
