import * as React from "react"

import { DatePicker } from "./date-picker"
import { Button } from "./button"

export default function Example() {
  return (
    <DatePicker style={{ maxWidth: "100%" }}>
      <Button
        variant="outline"
        type="button"
        data-trigger=""
        aria-haspopup="dialog"
      >
        Pick a date
      </Button>
      <input type="hidden" name="date" />
      <div
        data-calendar=""
        popover="auto"
        role="dialog"
        aria-label="Choose date"
      />
    </DatePicker>
  )
}
