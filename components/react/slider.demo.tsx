import * as React from "react"

import { Slider } from "./slider"

export default function Example() {
  return (
    <Slider
      aria-label="Volume"
      defaultValue={75}
      style={{ width: "min(100%,20rem)" }}
    />
  )
}
