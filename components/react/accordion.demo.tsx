import * as React from "react"

import { Accordion } from "./accordion"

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
      <Accordion style={{ maxWidth: "24rem" }}>
        <details name="faq" open>
          <summary>What are your shipping options?</summary>
          <p>
            We offer standard (5-7 days), express (2-3 days), and overnight
            shipping. Free shipping on international orders.
          </p>
        </details>
        <details name="faq">
          <summary>What is your return policy?</summary>
          <p>
            Return unused items in their original packaging within 30 days for a
            full refund.
          </p>
        </details>
        <details name="faq">
          <summary>How can I contact customer support?</summary>
          <p>Email support@example.com or reach us by live chat on weekdays.</p>
        </details>
      </Accordion>
    </div>
  )
}
