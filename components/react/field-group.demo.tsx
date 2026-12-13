import * as React from "react"
import { FieldGroup } from "./field-group"
import { Field } from "./field"
import { Input } from "./input"
import { FieldLabel } from "./field-label"
export default function Example() {
  return (
    <div style={{ width: "min(100%,20rem)" }}>
      <FieldGroup aria-label="Contact details">
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" placeholder="Alex Morgan" />
        </Field>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" type="email" placeholder="alex@example.com" />
        </Field>
      </FieldGroup>
    </div>
  )
}
