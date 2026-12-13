import * as React from "react"
import { TagsInput } from "./tags-input"
const fruits = ["Apple", "Banana"]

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
      <TagsInput defaultValue={fruits} placeholder="Fruits..." />
    </div>
  )
}
