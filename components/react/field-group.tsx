import * as React from "react"

const css = /* CSS */ `
.ui-field-group {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.15rem;
  min-width: 0;
}
.ui-field-group[hidden] {
  display: none;
}
`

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
