import { useState } from "react"
import {
  IconChartBar,
  IconArrowsExchange,
  IconChartDots,
  IconBuildingBank,
  IconChartPie,
  IconFileText,
  IconWallet,
  IconReportAnalytics,
  IconTargetArrow,
  IconCalendarWeek,
  IconHelpCircle,
  IconBook,
  IconMessageCircle,
  IconActivity,
  IconWorld,
  IconUser,
  IconCreditCard,
  IconBell,
  IconShield,
  IconPalette,
} from "@tabler/icons-react"
import { Card } from "@spanui/react/card"
import { Button } from "@spanui/react/button"

const groups = [
  {
    label: "Overview",
    active: "Analytics",
    items: [
      ["Analytics", IconChartBar],
      ["Transactions", IconArrowsExchange],
      ["Investments", IconChartDots],
      ["Accounts", IconBuildingBank],
      ["Spending", IconChartPie],
    ],
  },
  {
    label: "Planning",
    active: "",
    items: [
      ["Documents", IconFileText],
      ["Budget", IconWallet],
      ["Reports", IconReportAnalytics],
      ["Goals", IconTargetArrow],
      ["Calendar", IconCalendarWeek],
    ],
  },
  {
    label: "Support",
    active: "",
    items: [
      ["Help Center", IconHelpCircle],
      ["Docs", IconBook],
      ["Contact Us", IconMessageCircle],
      ["Status", IconActivity],
      ["Community", IconWorld],
    ],
  },
  {
    label: "Account",
    active: "Billing",
    items: [
      ["Profile", IconUser],
      ["Billing", IconCreditCard],
      ["Notifications", IconBell],
      ["Security", IconShield],
      ["Appearance", IconPalette],
    ],
  },
] as const

function Section({ group }: { group: (typeof groups)[number] }) {
  const [selected, setSelected] = useState<string>(group.active)
  return (
    <Card className="mini-nav">
      <div className="mini-title">{group.label}</div>
      <div className="detail-stack">
        {group.items.map(([label, Icon]) => (
          <Button
            key={label}
            variant={selected === label ? "secondary" : "ghost"}
            onClick={() => setSelected(label)}
            aria-pressed={selected === label}
          >
            <Icon size={16} strokeWidth={1.7} />
            {label}
          </Button>
        ))}
      </div>
    </Card>
  )
}
export function SidebarNav() {
  return (
    <div className="mini-grid">
      {groups.map((group) => (
        <Section key={group.label} group={group} />
      ))}
    </div>
  )
}
