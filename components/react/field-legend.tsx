import * as React from "react"
import css from "../styles/field-legend.css?raw"

export function FieldLegend({
  className = "",
  ...props
}: React.ComponentProps<"legend">) {
  return (
    <>
      <style href="native-field-legend" precedence="components">
        {css}
      </style>
      <legend
        {...props}
        className={`ui-field-legend ${className}`}
        data-slot="field-legend"
      />
    </>
  )
}
