import * as React from "react"

const css = /* CSS */ `
.ui-field-legend {max-width:100%; overflow-wrap:anywhere;}
`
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
