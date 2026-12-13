import * as React from "react"
import { NumberField } from "./number-field"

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
      <NumberField label="Age" min={0} defaultValue={18} />
    </div>
  )
}
