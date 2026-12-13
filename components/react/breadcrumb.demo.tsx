import { EllipsisIcon } from "./icons"
import * as React from "react"

import { Breadcrumb } from "./breadcrumb"

const styles = /* CSS */ `
.crumb-demo {
  position: relative;
}
.crumb-demo summary {
  list-style: none;
  display: grid;
  place-items: center;
  cursor: pointer;
  width: 28px;
  height: 28px;
}
.crumb-demo div {
  position: absolute;
  background: var(--background, light-dark(white, #0a0a0a));
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  padding: 8px;
  border-radius: 8px;
  display: grid;
  gap: 4px;
  z-index: 1;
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
      <Breadcrumb>
        <ol>
          <li>
            <a href="#home">Home</a>
          </li>
          <li>
            <details className="crumb-demo">
              <summary aria-label="Show more links">
                <EllipsisIcon />
              </summary>
              <div>
                <a href="#docs">Docs</a>
                <a href="#examples">Examples</a>
              </div>
            </details>
          </li>
          <li>
            <a href="#components">Components</a>
          </li>
          <li>
            <span aria-current="page">Breadcrumb</span>
          </li>
        </ol>
      </Breadcrumb>
    </div>
  )
}
