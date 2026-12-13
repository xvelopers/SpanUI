import * as React from "react"
import { Label } from "./label"

const css = /* CSS */ `
.ui-label.ui-field-label {line-height:1.375;align-items:center;}
.ui-field-label:has(input){line-height:1.5;}
`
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
