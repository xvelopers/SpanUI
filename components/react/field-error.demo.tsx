import * as React from "react"
import { FieldError } from "./field-error"
import { Field } from "./field"
import { Input } from "./input"
import { FieldLabel } from "./field-label"
export default function Example() {
  return (
    <div style={{ width: "min(100%,20rem)" }}>
      <Field>
        <FieldLabel htmlFor="contact-email">Email</FieldLabel>
        <Input
          id="contact-email"
          type="email"
          placeholder="you@example.com"
          aria-invalid="true"
          aria-describedby="email-error"
        />
        <FieldError id="email-error">Enter a valid email address.</FieldError>
      </Field>
    </div>
  )
}
