import * as React from "react"

import { Resizable } from "./resizable"

const styles = /* CSS */ `
.panel-demo div:not(.ui-resizable, [role]) {
  display: grid;
  place-items: center;
  font-size: 16px;
  font-weight: 600;
}
.panel-demo > [role="separator"]::after {
  content: "";
  width: 4px;
  height: 24px;
}
.panel-demo .ui-resizable > [role="separator"]::after {
  content: "";
  width: 4px;
  height: 24px;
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
      <Resizable
        className="panel-demo"
        style={{ width: "min(100%,24rem)", height: "15rem" }}
      >
        <div>One</div>
        <div role="separator" aria-label="Resize columns" />
        <Resizable
          data-direction="vertical"
          data-initial="25"
          style={{ border: "0", borderRadius: "0" }}
        >
          <div>Two</div>
          <div role="separator" aria-label="Resize rows" />
          <div>Three</div>
        </Resizable>
      </Resizable>
    </div>
  )
}
