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
          className="contribution-chart"
          role="img"
          aria-label="Last 5 months of contribution activity"
        >
          {chartData.map((item, index) => (
            <div key={item.month} className="contribution-column">
              <div
                data-index={index}
                className="contribution-bar"
                style={{ height: `${(item.amount / maxAmount) * 100}%` }}
              />
              <span className="chart-label">{item.month}</span>
            </div>
          ))}
        </div>
      </CardContent>
      <CardContent>
        <div className="contribution-plans">
          <Item variant="muted" className="metric-panel">
            <div className="detail-stack">
              <span className="metric-label">Upcoming</span>
              <span className="plan-name">May 2024</span>
              <span className="caption">Scheduled</span>
            </div>
          </Item>
          <Item variant="muted" className="extra-plan">
            <div className="detail-stack">
              <span className="metric-label">Savings Plan</span>
              <span className="plan-name">Accelerated</span>
              <span className="caption">Recurring</span>
            </div>
          </Item>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="card-action"
          onClick={() => setReport(!report)}
          aria-expanded={report}
        >
          {report ? "Hide Report" : "View Full Report"}
        </Button>
        {report && (
          <dl className="history-list">
            {chartData.map((row) => (
              <div key={row.month} className="history-row">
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
