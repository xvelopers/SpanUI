import * as React from "react"
import css from "../styles/field-set.css?raw"

export function FieldSet({
  className = "",
  ...props
}: React.ComponentProps<"fieldset">) {
  return (
    <>
      <style href="native-field-set" precedence="components">
        {css}
      </style>
      <fieldset
        {...props}
        className={`ui-field-set ${className}`}
        data-slot="field-set"
      />
    </>
  )
}
