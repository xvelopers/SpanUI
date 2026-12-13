"use client"
import * as React from "react"
import { Sonner, toast } from "./sonner"
import { Button } from "./button"
function notify() {
  toast("Event has been created", {
    description: "Sunday, December 03, 2023 at 9:00 AM",
    action: { label: "Undo", onClick: () => console.log("Undo") },
  })
}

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
      <Sonner>
        <Button
          variant="outline"
          data-trigger=""
          type="button"
          onClick={notify}
        >
          Show Toast
        </Button>
      </Sonner>
    </div>
  )
}
