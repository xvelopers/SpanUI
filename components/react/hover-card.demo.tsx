import * as React from "react"

import { HoverCard } from "./hover-card"

export default function Example() {
  return (
    <div
      style={{
        width: "100%",
        minWidth: "0",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        justifyItems: "center",
        gap: "12px",
        fontSize: "14px",
        lineHeight: "20px",
      }}
    >
      <HoverCard trigger="Hover Here">
        <strong>@nextjs</strong>
        <p style={{ color: "inherit" }}>
          The React Framework – created and maintained by @vercel.
        </p>
        <span
          style={{
            fontSize: "12px",
            lineHeight: "16px",
            color: "var(--muted-foreground,light-dark(#737373,#a1a1a1))",
          }}
        >
          Joined December 2021
        </span>
      </HoverCard>
    </div>
  )
}
