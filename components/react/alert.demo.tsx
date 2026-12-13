import { CircleCheckIcon, InfoIcon } from "./icons"
import * as React from "react"

import { Alert } from "./alert"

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
      <div style={{ display: "grid", gap: "16px", width: "min(100%,28rem)" }}>
        <Alert>
          <CircleCheckIcon />
          <strong>Payment successful</strong>
          <p>
            Your payment of $29.99 has been processed. A receipt has been sent
            to your email address.
          </p>
        </Alert>
        <Alert>
          <InfoIcon />
          <strong>New feature available</strong>
          <p>
            We've added dark mode support. You can enable it in your account
            settings.
          </p>
        </Alert>
      </div>
    </div>
  )
}
