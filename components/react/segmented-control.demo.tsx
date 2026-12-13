import * as React from "react"
import { SegmentedControl } from "./segmented-control"

export default function Example() {
  return (
    <SegmentedControl aria-label="Time range">
      <label>
        <input type="radio" name="range" value="day" />
        Day
      </label>
      <label>
        <input type="radio" name="range" value="week" defaultChecked />
        Week
      </label>
      <label>
        <input type="radio" name="range" value="month" />
        Month
      </label>
    </SegmentedControl>
  )
}
