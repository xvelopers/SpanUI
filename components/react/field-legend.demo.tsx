import * as React from "react"
import { FieldSet } from "./field-set"
import { FieldLegend } from "./field-legend"
import { Field } from "./field"
import { FieldLabel } from "./field-label"
import { Input } from "./input"
export default function Example() {
  return (
    <div style={{ width: "min(100%,20rem)" }}>
      <FieldSet>
        <FieldLegend>Shipping address</FieldLegend>
        <Field>
          <FieldLabel htmlFor="street">Street</FieldLabel>
          <Input
            id="street"
            autoComplete="street-address"
            placeholder="12 Market Street"
          />
        </Field>
      </FieldSet>
    </div>
  )
}
