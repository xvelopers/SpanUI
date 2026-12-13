import { useState } from "react"
import {
  IconLock,
  IconAlertCircle,
  IconSettings,
  IconCalendarWeek,
  IconRefresh,
  IconPlus,
  IconChevronRight,
} from "@tabler/icons-react"
import { Card } from "@spanui/react/card"
import { CardHeader } from "@spanui/react/card-header"
import { CardTitle } from "@spanui/react/card-title"
import { CardDescription } from "@spanui/react/card-description"
import { CardContent } from "@spanui/react/card-content"
import { Button } from "@spanui/react/button"
import { Input } from "@spanui/react/input"
import { Field } from "@spanui/react/field"
import { FieldLabel } from "@spanui/react/field-label"
import { Item } from "@spanui/react/item"
import Link from "../site-link"

export function AccountAccess() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Access</CardTitle>
        <CardDescription>Preview the account security form.</CardDescription>
      </CardHeader>
      <CardContent className="account-fields">
        <Field>
          <FieldLabel htmlFor="demo-email">Email Address</FieldLabel>
          <Input id="demo-email" readOnly value="artist@studio.inc" />
        </Field>
        <Field>
          <div className="metric-row">
            <FieldLabel htmlFor="demo-password">Current Password</FieldLabel>
            <span className="demo-label">DEMO</span>
          </div>
          <Input id="demo-password" readOnly value="••••••••••••••••••••••" />
        </Field>
        <Button disabled>
          <IconLock size={16} />
          Update Security
        </Button>
        <Item variant="muted">
          <IconAlertCircle className="danger-icon" size={16} />
          <div className="account-info">
            <strong>Danger Zone</strong>
            <p className="account-detail">Archive account and remove catalog</p>
          </div>
          <IconChevronRight size={16} />
        </Item>
      </CardContent>
    </Card>
  )
}
const actions = [
  [
    IconSettings,
    "Change transfer limit",
    "Adjust how much you can send from your balance.",
    "Daily limit · $2,500",
  ],
  [
    IconCalendarWeek,
    "Scheduled transfers",
    "Set up a transfer to send at a later date.",
    "No upcoming transfers",
  ],
  [
    IconRefresh,
    "Recurring card payments",
    "Manage your repeated card transactions.",
    "No recurring payments",
  ],
] as const
export function Payments() {
  const [active, setActive] = useState("")
  return (
    <Card>
      <CardContent className="holdings">
        <div className="payments-title">
          <Link href="/">Home</Link>
          <IconChevronRight size={12} />
          •••
          <IconChevronRight size={12} />
          <span className="foreground">Payments</span>
        </div>
        {actions.map(([Icon, title, desc, detail]) => (
          <button
            className="payment-choice"
            key={title}
            aria-expanded={active === title}
            onClick={() => setActive(active === title ? "" : title)}
          >
            <span className="payment-option">
              <Icon className="payment-icon" size={17} />
              <span className="detail-stack">
                <strong className="emphasis">{title}</strong>
                <span className="muted">{desc}</span>
                {active === title && detail}
              </span>
              <IconChevronRight size={14} className="payment-arrow" />
            </span>
          </button>
        ))}
      </CardContent>
    </Card>
  )
}
export function DistributeTrack() {
  const [name, setName] = useState("")
  return (
    <Card>
      <CardContent className="upload-panel">
        <IconPlus className="upload-icon" size={38} />
        <CardTitle>Distribute Track</CardTitle>
        <CardDescription>
          Choose your first master to preview your release. Files stay on this
          device.
        </CardDescription>
        <label className="upload-label">
          {name || "Create Release"}
          <input
            type="file"
            accept="audio/*"
            aria-label="Choose audio file"
            className="visually-hidden"
            onChange={(event) => setName(event.target.files?.[0]?.name || "")}
          />
        </label>
      </CardContent>
    </Card>
  )
}
