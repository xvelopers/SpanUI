import { ArrowUpIcon } from "./icons"
import * as React from "react"

import { Button } from "./button"

export default function Example() {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <Button variant="outline">Button</Button>
      <Button variant="outline" size="icon" aria-label="Submit">
        <ArrowUpIcon />
      </Button>
    </div>
  )
}
