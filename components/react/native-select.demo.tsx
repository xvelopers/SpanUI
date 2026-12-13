import * as React from "react"

import { NativeSelect } from "./native-select"

export default function Example() {
  return (
    <NativeSelect aria-label="Status" defaultValue="">
      <option value="">Select status</option>
      <option value="todo">Todo</option>
      <option value="in-progress">In Progress</option>
      <option value="done">Done</option>
      <option value="cancelled">Cancelled</option>
    </NativeSelect>
  )
}
