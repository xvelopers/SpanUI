import * as React from "react"
import { Card } from "./card"
import { CardHeader } from "./card-header"
import { CardContent } from "./card-content"
import { Progress } from "./progress"
export default function Example() {
  return (
    <div style={{ width: "min(100%,20rem)" }}>
      <Card>
        <CardHeader>
          <h3>Storage</h3>
        </CardHeader>
        <CardContent>
          <p>6 GB of 10 GB used</p>
          <Progress value={60} aria-label="Storage used" />
        </CardContent>
      </Card>
    </div>
  )
}
