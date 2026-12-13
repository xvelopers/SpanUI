import * as React from "react"

import { ContextMenu } from "./context-menu"
import { Kbd } from "./kbd"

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
      <ContextMenu trigger="Right click here">
        <button role="menuitem" type="button">
          Back<Kbd>⌘[</Kbd>
        </button>
        <button role="menuitem" type="button" disabled>
          Forward<Kbd>⌘]</Kbd>
        </button>
        <button role="menuitem" type="button">
          Reload<Kbd>⌘R</Kbd>
        </button>
        <button
          role="menuitem"
          type="button"
          aria-haspopup="menu"
          aria-expanded="false"
        >
          More Tools<Kbd aria-hidden="true">›</Kbd>
        </button>
        <div
          role="menu"
          popover="auto"
          className="ui-context-menu-panel"
          aria-label="More Tools"
        >
          <button role="menuitem" type="button">
            Save Page As...
          </button>
          <button role="menuitem" type="button">
            Create Shortcut...
          </button>
          <button role="menuitem" type="button">
            Developer Tools
          </button>
        </div>
        <hr />
        <button role="menuitem" type="button">
          Show Bookmarks<Kbd>✓</Kbd>
        </button>
        <button role="menuitem" type="button">
          Show Full URLs
        </button>
        <hr />
        <strong>People</strong>
        <button role="menuitem" type="button">
          Pedro Duarte<Kbd>✓</Kbd>
        </button>
        <button role="menuitem" type="button">
          Colm Tuite
        </button>
      </ContextMenu>
    </div>
  )
}
