import * as React from "react"

import { Toast } from "./toast"
import { Button } from "./button"

export default function Example() {
  return (
    <Toast>
      <Button variant="outline" type="button" data-trigger="">
        Show Toast
      </Button>
      <div popover="manual" role="status">
        <div>
          <strong>Event created</strong>
          <p>Sunday, December 3 at 9:00 AM</p>
        </div>
        <Button variant="outline" type="button" data-dismiss="">
          Undo
        </Button>
      </div>
    </Toast>
  )
}
