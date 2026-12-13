import * as React from "react"

import { Menubar } from "./menubar"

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
      <Menubar aria-label="Main" style={{ width: "min(100%,288px)" }}>
        <details>
          <summary>File</summary>
          <div role="menu">
            <button type="button" role="menuitem">
              New Tab
            </button>
            <button type="button" role="menuitem">
              New Window
            </button>
            <button type="button" role="menuitem">
              Print
            </button>
          </div>
        </details>
        <details>
          <summary>Edit</summary>
          <div role="menu">
            <button type="button" role="menuitem">
              Undo
            </button>
            <button type="button" role="menuitem">
              Redo
            </button>
          </div>
        </details>
        <details>
          <summary>View</summary>
          <div role="menu">
            <button type="button" role="menuitem">
              Zoom In
            </button>
            <button type="button" role="menuitem">
              Zoom Out
            </button>
          </div>
        </details>
        <details>
          <summary>Profiles</summary>
          <div role="menu">
            <button type="button" role="menuitem">
              Alex
            </button>
            <button type="button" role="menuitem">
              Sam
            </button>
          </div>
        </details>
      </Menubar>
    </div>
  )
}
