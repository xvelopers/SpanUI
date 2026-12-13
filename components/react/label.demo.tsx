import * as React from "react"

import { Label } from "./label"
import { Checkbox } from "./checkbox"

export default function Example() {
  return (
    <div
      style={{
        width: "100%",
        minWidth: "0",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        justifyItems: "center",
        gap: "12px",
        fontSize: "14px",
        lineHeight: "20px",
      }}
    >
      <Label>
        <Checkbox />
        Accept terms and conditions
      </Label>
    </div>
  )
}
