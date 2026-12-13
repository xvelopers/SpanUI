import * as React from "react"

import { Dialog } from "./dialog"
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
      <Dialog
        trigger="Open Dialog"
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
            <Button variant="outline" value="cancel" type="submit">
              Cancel
            </Button>
            <Button value="confirm" type="submit">
              Save changes
            </Button>
          </footer>
        </form>
      </Dialog>
    </div>
  )
}
