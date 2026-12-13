import * as React from "react"

import { Sheet } from "./sheet"
import { Button } from "./button"
import { Input } from "./input"
import { Label } from "./label"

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
      <Sheet
        trigger="Open"
        title="Edit profile"
        description="Make changes to your profile here. Click save when you're done."
      >
        <form method="dialog">
          <Label>
            Name
            <Input name="name" defaultValue="Pedro Duarte" />
          </Label>
          <Label>
            Username
            <Input name="username" defaultValue="@peduarte" />
          </Label>
          <footer>
            <Button value="confirm" type="submit">
              Save changes
            </Button>
            <Button variant="outline" value="cancel" type="submit">
              Close
            </Button>
          </footer>
        </form>
      </Sheet>
    </div>
  )
}
