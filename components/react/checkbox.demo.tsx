import * as React from "react"

import { Checkbox } from "./checkbox"
import { Label } from "./label"

export default function Example() {
  return (
    <div
      style={{
        display: "grid",
        gap: "1.3rem",
        width: "min(100%,24rem)",
        fontSize: 14,
        fontWeight: 500,
        lineHeight: "20px",
      }}
    >
      <Label style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Checkbox name="checkbox" />
        Accept terms and conditions
      </Label>
      <Label style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <Checkbox name="terms" defaultChecked />
        <span>
          Accept terms and conditions
          <span
            style={{
              display: "block",
              fontWeight: 400,
              color: "light-dark(#737373,#a1a1a1)",
            }}
          >
            By clicking this checkbox, you agree to the terms.
          </span>
        </span>
      </Label>
      <Label
        style={{ display: "flex", alignItems: "center", gap: 8, opacity: 0.5 }}
      >
        <Checkbox name="disabled" disabled />
        Enable notifications
      </Label>
      <Label
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 8,
          padding: 10,
          border: "1px solid light-dark(#e5e5e5,#ffffff1a)",
          borderRadius: 10,
        }}
      >
        <Checkbox name="notifications" />
        <span>
          Enable notifications
          <span
            style={{
              display: "block",
              fontWeight: 400,
              color: "light-dark(#737373,#a1a1a1)",
            }}
          >
            You can enable or disable notifications at any time.
          </span>
        </span>
      </Label>
    </div>
  )
}
