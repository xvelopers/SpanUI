import * as React from "react"

import { Calendar } from "./calendar"

const today = new Date()
const selected = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  "07",
].join("-")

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
      <Calendar data-dropdown="">
        <input type="hidden" name="date" defaultValue={selected} />
        <div data-calendar="" role="group" aria-label="Choose date" />
      </Calendar>
    </div>
  )
}
