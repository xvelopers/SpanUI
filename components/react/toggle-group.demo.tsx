import { BoldIcon, ItalicIcon, UnderlineIcon } from "./icons"
import * as React from "react"

import { ToggleGroup } from "./toggle-group"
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
      <ToggleGroup
        aria-label="Formatting"
        data-spaced=""
        data-variant="outline"
        data-multiple="true"
        style={{ gap: "8px" }}
      >
        <Button
          variant="ghost"
          type="button"
          aria-label="Bold"
          style={{ width: "38px" }}
        >
          <BoldIcon />
        </Button>
        <Button
          variant="ghost"
          type="button"
          aria-label="Italic"
          style={{ width: "38px" }}
        >
          <ItalicIcon />
        </Button>
        <Button
          variant="ghost"
          type="button"
          aria-label="Underline"
          style={{ width: "38px" }}
        >
          <UnderlineIcon />
        </Button>
      </ToggleGroup>
    </div>
  )
}
