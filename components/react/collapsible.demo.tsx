import { ChevronsUpDownIcon } from "./icons"
import * as React from "react"

import { Collapsible } from "./collapsible"

const styles = /* CSS */ `
.order-demo {
  width: min(350px, 100%);
  position: relative;
}
.order-demo > div {
  position: absolute;
  top: 40px;
  inset-inline: 0;
}
.order-demo summary {
  padding: 0 16px;
  height: 32px;
  margin-bottom: 46px;
}
.order-demo summary::after {
  display: none;
}
`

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
      <style>{styles}</style>
      <div className="order-demo">
        <Collapsible>
          <summary>
            Order #4189
            <ChevronsUpDownIcon />
          </summary>
          <div style={{ display: "grid", gap: "8px" }}>
            <div
              style={{
                padding: "8px 16px",
                border: "1px solid var(--border,light-dark(#e5e5e5,#ffffff1a))",
                borderRadius: "8px",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  color: "var(--muted-foreground,light-dark(#737373,#a1a1a1))",
                }}
              >
                Carrier
              </span>
              <span style={{ fontWeight: "500" }}>UPS</span>
            </div>
            <div
              style={{
                padding: "8px 16px",
                border: "1px solid var(--border,light-dark(#e5e5e5,#ffffff1a))",
                borderRadius: "8px",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  color: "var(--muted-foreground,light-dark(#737373,#a1a1a1))",
                }}
              >
                Tracking
              </span>
              <span style={{ fontWeight: "500" }}>1Z123456789</span>
            </div>
          </div>
        </Collapsible>
        <div
          style={{
            padding: "8px 16px",
            border: "1px solid var(--border,light-dark(#e5e5e5,#ffffff1a))",
            borderRadius: "8px",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              color: "var(--muted-foreground,light-dark(#737373,#a1a1a1))",
            }}
          >
            Status
          </span>
          <span style={{ fontWeight: "500" }}>Shipped</span>
        </div>
      </div>
    </div>
  )
}
