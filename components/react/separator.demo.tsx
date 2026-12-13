import * as React from "react"

import { Separator } from "./separator"

export default function Example() {
  return (
    <div
      style={{
        display: "grid",
        gap: 16,
        maxWidth: "24rem",
        fontSize: 14,
        lineHeight: "20px",
      }}
    >
      <div>
        <div style={{ fontWeight: 500, lineHeight: 1, marginBottom: 6 }}>
          SpanUI
        </div>
        <div style={{ color: "light-dark(#737373,#a1a1a1)" }}>
          The Foundation for your Design System
        </div>
      </div>
      <Separator />
      <div>
        A set of beautifully designed components that you can customize, extend,
        and build on.
      </div>
    </div>
  )
}
