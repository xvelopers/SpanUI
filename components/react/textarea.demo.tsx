import * as React from "react"

import { Textarea } from "./textarea"

export default function Example() {
  return (
    <Textarea
      style={{ maxWidth: "20rem" }}
      aria-label="Message"
      placeholder="Type your message here."
    />
  )
}
