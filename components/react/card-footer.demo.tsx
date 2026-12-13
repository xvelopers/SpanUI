import * as React from "react"
import { Card } from "./card"
import { CardHeader } from "./card-header"
import { CardFooter } from "./card-footer"
import { Button } from "./button"
export default function Example() {
  return (
    <div style={{ width: "min(100%,20rem)" }}>
      <Card>
        <CardHeader>
          <h3>Save changes?</h3>
          <p>Update your profile on all devices.</p>
        </CardHeader>
        <CardFooter>
          <Button variant="outline">Cancel</Button>
          <Button>Save</Button>
        </CardFooter>
      </Card>
    </div>
  )
}
