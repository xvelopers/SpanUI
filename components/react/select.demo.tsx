import * as React from "react"

import { Select } from "./select"

export default function Example() {
  const items = [
    { label: "Select a fruit", value: "" },
    ...["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"].map((label) => ({
      label,
      value: label.toLowerCase(),
    })),
  ]
  return <Select items={items} label="Fruits" aria-label="Fruit" name="fruit" />
}
