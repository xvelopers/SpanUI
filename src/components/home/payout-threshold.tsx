import { Card } from "@spanui/react/card"
import { CardHeader } from "@spanui/react/card-header"
import { CardTitle } from "@spanui/react/card-title"
import { CardDescription } from "@spanui/react/card-description"
import { CardAction } from "@spanui/react/card-action"
import { Button } from "@spanui/react/button"
import { CardContent } from "@spanui/react/card-content"
import { FieldGroup } from "@spanui/react/field-group"
import { Field } from "@spanui/react/field"
import { FieldLabel } from "@spanui/react/field-label"
import { Select } from "@spanui/react/select"
import { Progress } from "@spanui/react/progress"
import { FieldDescription } from "@spanui/react/field-description"
import { Textarea } from "@spanui/react/textarea"
import { CardFooter } from "@spanui/react/card-footer"
import { IconX } from "@tabler/icons-react"
import { useState } from "react"

const CURRENCIES = [
  { label: "USD — United States Dollar", value: "usd" },
  { label: "EUR — Euro", value: "eur" },
  { label: "GBP — British Pound", value: "gbp" },
  { label: "JPY — Japanese Yen", value: "jpy" },
]

export function PayoutThreshold() {
  const [currency, setCurrency] = useState("usd")
  const [saved, setSaved] = useState(false)
  const symbol = (
    { usd: "$", eur: "€", gbp: "£", jpy: "¥" } as Record<string, string>
  )[currency]
  const [hidden, setHidden] = useState(false)
  if (hidden) return null
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payout Threshold</CardTitle>
        <CardDescription>
          Set the minimum balance required before a payout is triggered.
        </CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setHidden(true)}
            className="bg-muted"
            aria-label="Dismiss payout threshold"
          >
            <IconX size={15} />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="preferred-currency">
              Preferred Currency
            </FieldLabel>
            <Select
              items={CURRENCIES}
              id="preferred-currency"
              value={currency}
              onValueChange={(v) => {
                setCurrency(v)
                setSaved(false)
              }}
            />
          </Field>
          <Field>
            <div className="flex items-baseline justify-between">
              <FieldLabel id="min-payout-label">
                Minimum Payout Amount
              </FieldLabel>
              <span className="text-2xl font-semibold tabular-nums">
                {symbol}2500.00
              </span>
            </div>
            <Progress
              value={25}
              aria-labelledby="min-payout-label"
              aria-valuetext={symbol + "2,500 of " + symbol + "10,000"}
            />
            <div className="flex items-center justify-between">
              <FieldDescription>{symbol}50 (MIN)</FieldDescription>
              <FieldDescription>{symbol}10,000 (MAX)</FieldDescription>
            </div>
          </Field>
          <Field>
            <FieldLabel htmlFor="payout-notes">Notes</FieldLabel>
            <Textarea
              id="payout-notes"
              placeholder="Add any notes for this payout configuration..."
              rows={4}
              onChange={() => setSaved(false)}
            />
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={() => setSaved(true)}>
          {saved ? "Threshold Saved" : "Save Threshold"}
        </Button>
      </CardFooter>
    </Card>
  )
}
