import { Card } from "@spanui/react/card"
import { CardHeader } from "@spanui/react/card-header"
import { CardTitle } from "@spanui/react/card-title"
import { CardDescription } from "@spanui/react/card-description"
import { CardContent } from "@spanui/react/card-content"
import { Item } from "@spanui/react/item"
import { Progress } from "@spanui/react/progress"
import { CardFooter } from "@spanui/react/card-footer"

export function SavingsTargets() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Savings Targets</CardTitle>
        <CardDescription>
          Active milestones for 2024 across your portfolio. Monitor how close
          you are to each savings goal.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div role="list" className="metric-stack">
          <Item role="listitem" variant="muted" className="metric-panel">
            <div className="metric-stack">
              <span className="metric-label">Retirement</span>
              <span className="savings-value">$420,000</span>
              <Progress value={65} aria-label="Retirement savings progress" />
            </div>
            <div className="savings-row">
              <span className="caption">65% achieved</span>
              <span className="metric-value">$273,000</span>
            </div>
          </Item>
          <Item role="listitem" variant="muted" className="metric-panel">
            <div className="metric-stack">
              <span className="metric-label">Real Estate</span>
              <span className="savings-value">$85,000</span>
              <Progress value={32} aria-label="Real estate savings progress" />
            </div>
            <div className="savings-row">
              <span className="caption">32% achieved</span>
              <span className="metric-value">$27,200</span>
            </div>
          </Item>
        </div>
      </CardContent>
      <CardFooter>
        <CardDescription className="card-center">
          You have not met your targets for this year.
        </CardDescription>
      </CardFooter>
    </Card>
  )
}
