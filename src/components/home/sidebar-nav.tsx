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
    position: "xl:col-start-1 xl:row-start-2",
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
    position: "xl:col-start-1 xl:row-start-1",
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
    position: "xl:col-start-2 xl:row-start-1",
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
    position: "xl:col-start-2 xl:row-start-2",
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
    <Card className={"mini-nav " + group.position}>
      <div className="flex h-8 items-center text-xs text-foreground/80">
        {group.label}
      </div>
      <div className="grid gap-1">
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
    <div className="mini-grid grid w-full grid-cols-2 gap-4 xl:gap-6">
      {groups.map((group) => (
        <Section key={group.label} group={group} />
      ))}
    </div>
  )
}
