import * as React from "react"

import { Switch } from "./switch"
import { Label } from "./label"

export default function Example() {
  return (
    <Label
      style={{
        display: "flex",
        alignItems: "center",
        gap: ".5rem",
        fontSize: ".875rem",
        fontWeight: 500,
        lineHeight: "18px",
      }}
    >
      <Switch name="switch" />
      Airplane Mode
    </Label>
  )
}
