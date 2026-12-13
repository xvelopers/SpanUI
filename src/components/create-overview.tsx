import { useState } from "react"
import { Card } from "@spanui/react/card"
import { Chart } from "@spanui/react/chart"
import { Button } from "@spanui/react/button"
import { Dialog } from "@spanui/react/dialog"
import { Label } from "@spanui/react/label"
import { Slider } from "@spanui/react/slider"
import { Select } from "@spanui/react/select"
import { Switch } from "@spanui/react/switch"
import { Textarea } from "@spanui/react/textarea"
import { Table } from "@spanui/react/table"
import { Progress } from "@spanui/react/progress"
import { Badge } from "@spanui/react/badge"
import {
  CreditCard,
  Coffee,
  ShoppingBag,
  Plane,
  Music,
  ArrowUpRight,
  Wallet,
  Plus,
} from "lucide-react"
import {
  IconCreditCard,
  IconCoffee,
  IconShoppingBag,
  IconPlane,
  IconMusic,
  IconArrowUpRight,
  IconWallet,
  IconPlus,
} from "@tabler/icons-react"
import type { Preset } from "@/lib/create-theme"

const history = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((label, i) => ({
  label,
  value: [320, 470, 380, 590, 440, 650][i],
}))
const payments = [
  ["Design tools", "Subscription", "$48.00"],
  ["Coffee shop", "Food & drink", "$6.75"],
  ["Weekend trip", "Travel", "$240.00"],
  ["Music plan", "Subscription", "$10.99"],
]
const currencies = [
  { value: "USD", label: "USD — US Dollar" },
  { value: "EUR", label: "EUR — Euro" },
  { value: "GBP", label: "GBP — British Pound" },
]
function money(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
    amount
  )
}

export function Overview({ icons }: { icons: Preset["icons"] }) {
  const [amount, setAmount] = useState(250)
  const [balance, setBalance] = useState(1850)
  const [currency, setCurrency] = useState("USD")
  const [saved, setSaved] = useState(false)
  const [report, setReport] = useState(false)
  const [alerts, setAlerts] = useState(true)
  const [weekly, setWeekly] = useState(false)
  const [auto, setAuto] = useState(true)
  const tabler = icons === "Tabler"
  const paymentIcons = tabler
    ? [IconShoppingBag, IconCoffee, IconPlane, IconMusic]
    : [ShoppingBag, Coffee, Plane, Music]
  const CardIcon = tabler ? IconCreditCard : CreditCard
  const Arrow = tabler ? IconArrowUpRight : ArrowUpRight
  const WalletIcon = tabler ? IconWallet : Wallet
  const Add = tabler ? IconPlus : Plus
  return (
    <div className="cr-grid">
      <Card>
        <header>
          <h2>Contribution history</h2>
          <p>Last 6 months of activity</p>
        </header>
        <div className="cr-plot">
          <Chart
            label="Monthly contributions"
            data={history}
            color="color-mix(in srgb, var(--chart-1) 76%, var(--card))"
          />
        </div>
        <div className="cr-split">
          <div>
            <small>Next deposit</small>
            <strong>Dec 15</strong>
            <span>{auto ? "$250 scheduled" : "Paused"}</span>
          </div>
          <div>
            <small>Auto-save</small>
            <strong>{auto ? "Active" : "Off"}</strong>
            <span>{auto ? "Every month" : "Manual only"}</span>
          </div>
        </div>
        <div className="cr-end">
          <Button onClick={() => setReport(true)}>
            View report <Arrow size={16} />
          </Button>
        </div>
      </Card>
      <Card>
        <header>
          <h2>Payout settings</h2>
          <p>Choose when to transfer your earnings.</p>
        </header>
        <form
          className="cr-form"
          onChange={() => setSaved(false)}
          onSubmit={(e) => {
            e.preventDefault()
            setSaved(true)
          }}
        >
          <div>
            <Label htmlFor="currency">Preferred currency</Label>
            <Select
              aria-label="Preferred currency"
              id="currency"
              value={currency}
              items={currencies}
              onValueChange={(v) => {
                setCurrency(v)
                setSaved(false)
              }}
            />
          </div>
          <div>
            <Label htmlFor="amount">
              Minimum payout <b>{money(amount, currency)}</b>
            </Label>
            <Slider
              id="amount"
              min={50}
              max={1000}
              step={25}
              value={amount}
              onChange={(e) => setAmount(e.target.valueAsNumber)}
            />
            <div className="cr-limits">
              <span>{money(50, currency)}</span>
              <span>{money(1000, currency)}</span>
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" placeholder="Add a note…" rows={3} />
          </div>
          <Button type="submit">
            {saved ? "Settings saved" : "Save settings"}
          </Button>
        </form>
      </Card>
      <Card>
        <header>
          <h2>Savings goals</h2>
          <p>Your progress this year</p>
        </header>
        <div className="cr-goals">
          {(
            [
              ["Emergency fund", 8400, 70],
              ["Summer trip", 2250, 45],
            ] as const
          ).map(([label, total, progress]) => (
            <div key={label}>
              <small>{label}</small>
              <strong>{money(total).slice(0, -3)}</strong>
              <Progress aria-label={label} value={progress} />
              <span>
                {progress}% of {money((total * 100) / progress).slice(0, -3)}
              </span>
            </div>
          ))}
        </div>
        <div className="cr-end">
          <Label>
            Automatic deposits{" "}
            <Switch checked={auto} onCheckedChange={setAuto} />
          </Label>
        </div>
      </Card>
      <Card>
        <header>
          <h2>Recent transactions</h2>
          <p>Activity on your personal account</p>
        </header>
        <Table>
          <table aria-label="Recent transactions">
            <tbody>
              {payments.map(([name, type, value], i) => {
                const Icon = paymentIcons[i]
                return (
                  <tr key={name}>
                    <td>
                      <div className="cr-payment">
                        <i>
                          <Icon size={17} />
                        </i>
                        <div>
                          {name}
                          <span>{type}</span>
                        </div>
                      </div>
                    </td>
                    <td>−{value}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Table>
      </Card>
      <Card>
        <header>
          <h2>Available balance</h2>
          <WalletIcon data-slot="card-action" size={20} />
        </header>
        <div className="cr-balance">{money(balance)}</div>
        <div>
          <Badge variant="secondary">Personal account</Badge>
        </div>
        <div className="cr-bank">
          <CardIcon size={22} /> Visa •••• 9042
        </div>
        <div className="cr-end">
          <Button variant="outline" onClick={() => setBalance((v) => v + 100)}>
            <Add size={14} /> Add $100
          </Button>
        </div>
      </Card>
      <Card>
        <header>
          <h2>Notifications</h2>
          <p>Manage your email preferences.</p>
        </header>
        <div className="cr-settings">
          <Label>
            Payment alerts
            <Switch checked={alerts} onCheckedChange={setAlerts} />
          </Label>
          <Label>
            Weekly summary
            <Switch checked={weekly} onCheckedChange={setWeekly} />
          </Label>
        </div>
      </Card>
      <Dialog
        title="Contribution report"
        description="Your last six monthly deposits."
        open={report}
        onOpenChange={setReport}
      >
        <Table>
          <table>
            <tbody>
              {history.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td>{money(row.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Table>
        <Button onClick={() => setReport(false)}>Done</Button>
      </Dialog>
    </div>
  )
}
