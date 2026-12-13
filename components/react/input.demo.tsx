import * as React from "react"

import { Input } from "./input"
import { Label } from "./label"

export default function Example() {
  return (
    <Label
      style={{
        display: "grid",
        width: "min(100%, 20rem)",
        gap: ".5rem",
        fontSize: ".875rem",
        fontWeight: 500,
        lineHeight: "20px",
      }}
    >
      API Key
      <Input style={{ fontWeight: 400 }} type="password" placeholder="sk-..." />
      <span style={{ color: "light-dark(#737373, #a1a1a1)", fontWeight: 400 }}>
        Your API key is encrypted and stored securely.
      </span>
    </Label>
  )
}
