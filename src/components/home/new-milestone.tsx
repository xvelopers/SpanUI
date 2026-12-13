import { Grid } from "@/generated/layouts/grid"
import { Card } from "@spanui/react/card"
import { CardHeader } from "@spanui/react/card-header"
import { CardTitle } from "@spanui/react/card-title"
import { CardDescription } from "@spanui/react/card-description"
import { CardContent } from "@spanui/react/card-content"
import { FieldGroup } from "@spanui/react/field-group"
import { Field } from "@spanui/react/field"
import { FieldLabel } from "@spanui/react/field-label"
import { Input } from "@spanui/react/input"
import { CardFooter } from "@spanui/react/card-footer"
import { Button } from "@spanui/react/button"
import { useState } from "react"

export function NewMilestone() {
  const [goal, setGoal] = useState("")
  return (
    <Card>
      <form
        className="milestone-form"
        onSubmit={(event) => {
          event.preventDefault()
          setGoal(String(new FormData(event.currentTarget).get("goal")))
        }}
        onChange={() => setGoal("")}
        onReset={() => setGoal("")}
      >
        <CardHeader>
          <CardTitle>Set a new milestone</CardTitle>
          <CardDescription>
            Define your financial target and we&apos;ll help you pace your
            savings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="goal-name">Goal Name</FieldLabel>
              <Input
                id="goal-name"
                required
                name="goal"
                placeholder="e.g. New Car, Home Downpayment"
              />
            </Field>
            <Grid columns={2} className="milestone-fields">
              <Field>
                <FieldLabel htmlFor="target-amount">Target Amount</FieldLabel>
                <Input id="target-amount" defaultValue="$15,000" />
              </Field>
              <Field>
                <FieldLabel htmlFor="target-date">Target Date</FieldLabel>
                <Input id="target-date" defaultValue="Dec 2025" />
              </Field>
            </Grid>
          </FieldGroup>
        </CardContent>
        <CardFooter className="milestone-actions">
          <Button type="submit" className="card-action">
            {goal ? "Goal Created" : "Create Goal"}
          </Button>
          <Button type="reset" variant="outline" className="card-action">
            Cancel
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
