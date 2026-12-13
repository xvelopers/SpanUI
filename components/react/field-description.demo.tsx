import * as React from "react"
import { FieldDescription } from "./field-description"
import { Field } from "./field"
import { Input } from "./input"
import { FieldLabel } from "./field-label"
export default function Example() {
  return (
    <Field style={{ width: "min(100%,20rem)" }}>
      <FieldLabel htmlFor="handle">Username</FieldLabel>
      <Input id="handle" aria-describedby="hint" placeholder="alex" />
      <FieldDescription id="hint">
        Use letters, numbers and underscores.
      </FieldDescription>
    </Field>
  )
}
