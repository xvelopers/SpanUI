import { SearchIcon } from "./icons"
import * as React from "react"

import { InputGroup } from "./input-group"
import { Input } from "./input"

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
      <InputGroup style={{ width: "min(100%,20rem)" }}>
        <span>
          <SearchIcon />
        </span>
        <Input aria-label="Search" placeholder="Search..." />
        <span>12 results</span>
      </InputGroup>
    </div>
  )
}
