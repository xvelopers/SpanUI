import * as React from "react"
import { MultiSelect } from "./multi-select"

const items = ["React", "Vue", "Angular", "Svelte", "Solid", "Preact"].map(
  (label) => ({
    label,
    value: label.toLowerCase(),
  })
)

export default function Example() {
  return (
    <MultiSelect
      label="Frameworks"
      name="frameworks"
      items={items}
      defaultValue={["react", "vue"]}
    />
  )
}
