import * as React from "react"

import { Popover } from "./popover"
import { Input } from "./input"
import { Label } from "./label"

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
      <Popover trigger="Open popover">
        <strong>Dimensions</strong>
        <p>Set the dimensions for the layer.</p>
        <Label>
          Width
          <Input defaultValue="100%" />
        </Label>
        <Label>
          Max. width
          <Input defaultValue="300px" />
        </Label>
        <Label>
          Height
          <Input defaultValue="25px" />
        </Label>
        <Label>
          Max. height
          <Input defaultValue="none" />
        </Label>
      </Popover>
    </div>
  )
}
