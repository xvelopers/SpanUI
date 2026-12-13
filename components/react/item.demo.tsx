import { ChevronRightIcon, CircleCheckIcon } from "./icons"
import * as React from "react"

import { Item } from "./item"
import { Button } from "./button"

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
      <div style={{ width: "min(100%,28rem)", display: "grid", gap: "24px" }}>
        <Item variant="outline">
          <div>
            <strong>Basic Item</strong>
            <p>A simple item with title and description.</p>
          </div>
          <Button variant="outline">Action</Button>
        </Item>
        <Item variant="outline" size="sm">
          <CircleCheckIcon size="18" />
          <div>
            <strong>Your profile has been verified.</strong>
          </div>
          <ChevronRightIcon size="14" />
        </Item>
      </div>
    </div>
  )
}
