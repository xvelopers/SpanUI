import { CalendarIcon, CreditCardIcon, SettingsIcon } from "./icons"
import * as React from "react"

import { NavigationMenu } from "./navigation-menu"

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
      <NavigationMenu aria-label="Main">
        <details>
          <summary>Getting started</summary>
          <div>
            <a href="#introduction">Introduction</a>
            <a href="#installation">Installation</a>
            <a href="#theming">Theming</a>
          </div>
        </details>
        <details>
          <summary>Components</summary>
          <div>
            <a href="#button">Button</a>
            <a href="#select">Select</a>
            <a href="#tabs">Tabs</a>
          </div>
        </details>
        <details>
          <summary>With Icon</summary>
          <div>
            <a href="#inbox">
              <CreditCardIcon />
              Inbox
            </a>
            <a href="#calendar">
              <CalendarIcon />
              Calendar
            </a>
            <a href="#settings">
              <SettingsIcon />
              Settings
            </a>
          </div>
        </details>
        <a href="#docs" style={{ fontWeight: "500" }}>
          Docs
        </a>
      </NavigationMenu>
    </div>
  )
}
