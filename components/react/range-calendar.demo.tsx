import * as React from "react"
import { RangeCalendar } from "./range-calendar"
const now = new Date()
const month =
  now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0")
const dates = { start: month + "-11", end: month + "-18" }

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
      <RangeCalendar defaultValue={dates} />
    </div>
  )
}
