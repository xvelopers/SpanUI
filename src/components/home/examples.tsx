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
      <CardContent className="grid gap-6">
        <Field>
          <FieldLabel htmlFor="demo-email">Email Address</FieldLabel>
          <Input id="demo-email" readOnly value="artist@studio.inc" />
        </Field>
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="demo-password">Current Password</FieldLabel>
            <span className="text-xs text-muted-foreground">DEMO</span>
          </div>
          <Input id="demo-password" readOnly value="••••••••••••••••••••••" />
        </Field>
        <Button disabled>
          <IconLock size={16} />
          Update Security
        </Button>
        <Item variant="muted">
          <IconAlertCircle className="text-destructive" size={16} />
          <div className="min-w-0 flex-1">
            <strong>Danger Zone</strong>
            <p className="truncate">Archive account and remove catalog</p>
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
      <CardContent className="grid gap-4">
        <div className="mb-2 flex items-center gap-3 text-muted-foreground">
          <Link href="/">Home</Link>
          <IconChevronRight size={12} />
          •••
          <IconChevronRight size={12} />
          <span className="text-foreground">Payments</span>
        </div>
        {actions.map(([Icon, title, desc, detail]) => (
          <button
            className="text-left"
            key={title}
            aria-expanded={active === title}
            onClick={() => setActive(active === title ? "" : title)}
          >
            <span className="flex items-start gap-3 rounded-[18px] bg-muted/50 p-4 hover:bg-muted">
              <Icon className="mt-0.5 shrink-0" size={17} />
              <span className="grid gap-1">
                <strong className="font-medium">{title}</strong>
                <span className="text-muted-foreground">{desc}</span>
                {active === title && detail}
              </span>
              <IconChevronRight
                size={14}
                className="ml-auto shrink-0 self-center"
              />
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
      <CardContent className="flex flex-col items-center gap-3 py-4 text-center">
        <IconPlus className="rounded-xl bg-muted p-2" size={38} />
        <CardTitle>Distribute Track</CardTitle>
        <CardDescription>
          Choose your first master to preview your release. Files stay on this
          device.
        </CardDescription>
        <label className="max-w-full cursor-pointer truncate rounded-full bg-primary px-3 py-1.5 font-medium text-primary-foreground focus-within:ring-2">
          {name || "Create Release"}
          <input
            type="file"
            accept="audio/*"
            aria-label="Choose audio file"
            className="sr-only"
            onChange={(event) => setName(event.target.files?.[0]?.name || "")}
          />
        </label>
      </CardContent>
    </Card>
  )
}
