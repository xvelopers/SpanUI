import * as React from "react"

import { AlertDialog } from "./alert-dialog"
import { Button } from "./button"

export default function Example() {
  return (
    <AlertDialog
      trigger="Show Dialog"
      title="Are you absolutely sure?"
      description="This action cannot be undone. This will permanently delete your account from our servers."
    >
      <form method="dialog">
        <footer>
          <Button variant="outline" value="cancel" formNoValidate type="submit">
            Cancel
          </Button>
          <Button value="confirm" type="submit">
            Continue
          </Button>
        </footer>
      </form>
    </AlertDialog>
  )
}
