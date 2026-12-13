import * as React from "react"

import { RadioGroup } from "./radio-group"
import { Label } from "./label"

export default function Example() {
  return (
    <RadioGroup aria-label="Density">
      <Label>
        <input type="radio" name="density" value="default" />
        Default
      </Label>
      <Label>
        <input type="radio" name="density" value="comfortable" defaultChecked />
        Comfortable
      </Label>
      <Label>
        <input type="radio" name="density" value="compact" />
        Compact
      </Label>
    </RadioGroup>
  )
}
