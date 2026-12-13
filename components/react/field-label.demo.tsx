import * as React from "react"
import { FieldLabel } from "./field-label"
import { Field } from "./field"
import { Input } from "./input"
export default function Example() {
  return (
    <Field style={{ width: "min(100%,20rem)" }}>
      <FieldLabel htmlFor="username">Username</FieldLabel>
      <Input id="username" placeholder="alex" />
    </Field>
  )
}
