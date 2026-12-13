import * as React from "react"
import { ColorPicker } from "./color-picker"

export default function Example() {
  return (
    <ColorPicker
      name="accent"
      aria-label="Accent color"
      defaultValue="#7c3aed"
    />
  )
}
