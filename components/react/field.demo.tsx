import * as React from "react"

import { Field } from "./field"
import { Button } from "./button"
import { Checkbox } from "./checkbox"
import { Input } from "./input"
import { Label } from "./label"
import { NativeSelect } from "./native-select"
import { Textarea } from "./textarea"

const styles = /* CSS */ `
.payment-demo {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
  width: min(100%, 448px);
}
.payment-demo strong {
  font-weight: 500;
  font-size: 16px;
  line-height: 24px;
}
.payment-demo p {
  margin: 0;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  line-height: 21px;
}
.payment-demo select {
  height: 32px;
}
.payment-demo select:invalid {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
`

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
      <style>{styles}</style>
      <form className="payment-demo" method="dialog">
        <header>
          <strong>Payment Method</strong>
          <p>All transactions are secure and encrypted</p>
        </header>
        <Field>
          <Label htmlFor="person">Name on Card</Label>
          <Input
            id="person"
            autoComplete="cc-name"
            placeholder="Evil Rabbit"
            required
          />
        </Field>
        <Field>
          <Label htmlFor="number">Card Number</Label>
          <Input
            id="number"
            autoComplete="cc-number"
            inputMode="numeric"
            placeholder="1234 5678 9012 3456"
            required
          />
          <p>Enter your 16-digit card number</p>
        </Field>
        <div
          style={{
            display: "grid",
            gap: "16px",
            gridTemplateColumns: "repeat(3,minmax(0,1fr))",
          }}
        >
          <Field>
            <Label htmlFor="month">Month</Label>
            <NativeSelect required id="month" autoComplete="cc-exp-month">
              <option value="">MM</option>
              <option>01</option>
              <option>02</option>
              <option>03</option>
              <option>04</option>
              <option>05</option>
              <option>06</option>
              <option>07</option>
              <option>08</option>
              <option>09</option>
              <option>10</option>
              <option>11</option>
              <option>12</option>
            </NativeSelect>
          </Field>
          <Field>
            <Label htmlFor="year">Year</Label>
            <NativeSelect id="year" required autoComplete="cc-exp-year">
              <option value="">YYYY</option>
              <option>2026</option>
              <option>2027</option>
              <option>2028</option>
              <option>2029</option>
              <option>2030</option>
              <option>2031</option>
              <option>2032</option>
              <option>2033</option>
              <option>2034</option>
              <option>2035</option>
              <option>2036</option>
              <option>2037</option>
            </NativeSelect>
          </Field>
          <Field>
            <Label htmlFor="cvv">CVV</Label>
            <Input
              autoComplete="cc-csc"
              id="cvv"
              placeholder="123"
              inputMode="numeric"
              required
            />
          </Field>
        </div>
        <header
          style={{
            borderTop: "1px solid var(--border,light-dark(#e5e5e5,#ffffff1a))",
            paddingTop: "20px",
          }}
        >
          <strong>Billing Address</strong>
          <p>The billing address associated with your payment method</p>
        </header>
        <Field orientation="horizontal">
          <Checkbox id="same" defaultChecked />
          <Label htmlFor="same">Same as shipping address</Label>
        </Field>
        <Field>
          <Label htmlFor="comments">Comments</Label>
          <Textarea
            id="comments"
            placeholder="Add any additional comments"
            style={{ resize: "none", height: "64px" }}
          />
        </Field>
        <div style={{ display: "flex", gap: "10px" }}>
          <Button type="submit">Submit</Button>
          <Button variant="outline" type="reset">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
