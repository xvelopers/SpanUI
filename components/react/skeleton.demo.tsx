import * as React from "react"

import { Skeleton } from "./skeleton"

export default function Example() {
  return (
    <div
      style={{
        display: "flex",
        gap: 16,
        alignItems: "center",
        width: "min(100%,314px)",
      }}
      aria-busy="true"
    >
      <Skeleton style={{ width: 48, height: 48, borderRadius: "50%" }} />
      <div style={{ flex: 1, display: "grid", gap: 8 }}>
        <Skeleton style={{ height: 16 }} />
        <Skeleton style={{ width: "80%", height: 16 }} />
      </div>
    </div>
  )
}
