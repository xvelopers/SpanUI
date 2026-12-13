import * as React from "react"

import { Kbd } from "./kbd"

export default function Example() {
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 16 }}>
      <div style={{ display: "flex", gap: 4 }}>
        <Kbd>⌘</Kbd>
        <Kbd>⇧</Kbd>
        <Kbd>⌥</Kbd>
        <Kbd>⌃</Kbd>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <Kbd>Ctrl</Kbd>
        <span>+</span>
        <Kbd>B</Kbd>
      </div>
    </div>
  )
}
