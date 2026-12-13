import * as React from "react"

const css = /* CSS */ `
.ui-field-set {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.15rem;
  min-width: 0;
  border: 0;
  padding: 0;
  margin: 0;
}
.ui-field-set[hidden] {
  display: none;
}
.ui-field-set > legend {
  margin: 0 0 .75rem;
  padding: 0;
  font-weight: 500;
}
`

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
