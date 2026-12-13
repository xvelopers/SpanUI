import { Card } from "@spanui/react/card"
import { CardHeader } from "@spanui/react/card-header"
import { CardTitle } from "@spanui/react/card-title"
import { CardDescription } from "@spanui/react/card-description"
import { CardContent } from "@spanui/react/card-content"
import { Item } from "@spanui/react/item"
import { CardFooter } from "@spanui/react/card-footer"
import { Button } from "@spanui/react/button"
import { useState } from "react"

const chartData = [
  { month: "Dec", amount: 800 },
  { month: "Jan", amount: 1100 },
  { month: "Feb", amount: 900 },
  { month: "Mar", amount: 1300 },
  { month: "Apr", amount: 750 },
]

export function ContributionHistory() {
  const [report, setReport] = useState(false)
  const maxAmount = Math.max(...chartData.map((item) => item.amount))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contribution History</CardTitle>
        <CardDescription>Last 5 months of activity</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className="flex h-[200px] w-full items-end gap-3"
          role="img"
          aria-label="Last 5 months of contribution activity"
        >
          {chartData.map((item, index) => (
            <div
              key={item.month}
              className="flex h-full flex-1 flex-col justify-end gap-2"
            >
              <div
                data-index={index}
                className="min-h-2 rounded-lg data-[index=0]:bg-chart-1 data-[index=1]:bg-chart-2 data-[index=2]:bg-chart-3 data-[index=3]:bg-chart-4 data-[index=4]:bg-chart-5"
                style={{ height: `${(item.amount / maxAmount) * 100}%` }}
              />
              <span className="text-center text-xs text-muted-foreground">
                {item.month}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
      <CardContent>
        <div className="grid w-full grid-cols-1 gap-3 xl:grid-cols-2">
          <Item variant="muted" className="flex-col items-stretch">
            <div className="grid gap-1">
              <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                Upcoming
              </span>
              <span className="text-base font-semibold">May 2024</span>
              <span className="text-sm text-muted-foreground">Scheduled</span>
            </div>
          </Item>
          <Item
            variant="muted"
            className="hidden flex-col items-stretch xl:flex"
          >
            <div className="grid gap-1">
              <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                Savings Plan
              </span>
              <span className="text-base font-semibold">Accelerated</span>
              <span className="text-sm text-muted-foreground">Recurring</span>
            </div>
          </Item>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={() => setReport(!report)}
          aria-expanded={report}
        >
          {report ? "Hide Report" : "View Full Report"}
        </Button>
        {report && (
          <dl className="grid w-full gap-2">
            {chartData.map((row) => (
              <div key={row.month} className="flex justify-between">
                <dt>{row.month}</dt>
                <dd>${row.amount.toLocaleString("en-US")}</dd>
              </div>
            ))}
          </dl>
        )}
      </CardFooter>
    </Card>
  )
}
