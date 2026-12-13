import * as React from "react"

import { Spinner } from "./spinner"

export default function Example() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontSize: 14,
        lineHeight: "20px",
        width: "min(100%, 20rem)",
        padding: "11px 13px",
        boxSizing: "border-box",
        background: "light-dark(#f5f5f580,#26262680)",
        borderRadius: 16,
      }}
    >
      <Spinner />
      <span style={{ fontWeight: 500 }}>Processing payment...</span>
      <span style={{ marginInlineStart: "auto", fontWeight: 500 }}>
        $100.00
      </span>
    </div>
  )
}
