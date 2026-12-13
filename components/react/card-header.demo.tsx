import * as React from "react"
import { Card } from "./card"
import { CardHeader } from "./card-header"
import { Button } from "./button"
export default function Example() {
  return (
    <div style={{ width: "min(100%,20rem)" }}>
      <Card>
        <CardHeader>
          <h3>Project settings</h3>
          <p>Manage members and access.</p>
          <Button variant="link" data-slot="card-action">
            Edit
          </Button>
        </CardHeader>
      </Card>
    </div>
  )
}
