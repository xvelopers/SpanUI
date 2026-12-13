import { Card } from "@spanui/react/card"
import { CardHeader } from "@spanui/react/card-header"
import { CardTitle } from "@spanui/react/card-title"
import { CardDescription } from "@spanui/react/card-description"
import { CardContent } from "@spanui/react/card-content"
import { FieldGroup } from "@spanui/react/field-group"
import { Field } from "@spanui/react/field"
import { Checkbox } from "@spanui/react/checkbox"
import { FieldLabel } from "@spanui/react/field-label"
import { FieldDescription } from "@spanui/react/field-description"
import { CardFooter } from "@spanui/react/card-footer"
import { Button } from "@spanui/react/button"
import { useState } from "react"

const NOTIFICATIONS = [
  {
    id: "transactions",
    label: "Transaction alerts",
    description: "Deposits, withdrawals, and transfers.",
    defaultChecked: true,
  },
  {
    id: "security",
    label: "Security alerts",
    description: "Login attempts and account changes.",
    defaultChecked: true,
  },
  {
    id: "goals",
    label: "Goal milestones",
    description: "Updates at 25%, 50%, 75%, and 100%.",
    defaultChecked: false,
  },
  {
    id: "market",
    label: "Market updates",
    description: "Daily portfolio summary and price alerts.",
    defaultChecked: false,
  },
]

export function NotificationSettings() {
  const [saved, setSaved] = useState(false)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>
          Choose which email and push alerts you want to receive.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          {NOTIFICATIONS.map((n) => (
            <Field key={n.id} orientation="horizontal">
              <Checkbox
                id={`notify-${n.id}`}
                onChange={() => setSaved(false)}
                defaultChecked={n.defaultChecked}
              />
              <div className="detail-stack">
                <FieldLabel htmlFor={`notify-${n.id}`}>{n.label}</FieldLabel>
                <FieldDescription>{n.description}</FieldDescription>
              </div>
            </Field>
          ))}
        </FieldGroup>
      </CardContent>
      <CardFooter>
        <Button className="card-action" onClick={() => setSaved(true)}>
          {saved ? "Preferences Saved" : "Save Preferences"}
        </Button>
      </CardFooter>
    </Card>
  )
}
