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
        <div role="list" className="grid w-full gap-3">
          <Item
            role="listitem"
            variant="muted"
            className="flex-col items-stretch"
          >
            <div className="grid w-full gap-3">
              <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                Retirement
              </span>
              <span className="text-3xl font-semibold tabular-nums">
                $420,000
              </span>
              <Progress value={65} aria-label="Retirement savings progress" />
            </div>
            <div className="flex w-full justify-between">
              <span className="text-sm text-muted-foreground">
                65% achieved
              </span>
              <span className="text-sm font-medium tabular-nums">$273,000</span>
            </div>
          </Item>
          <Item
            role="listitem"
            variant="muted"
            className="flex-col items-stretch"
          >
            <div className="grid w-full gap-3">
              <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                Real Estate
              </span>
              <span className="text-3xl font-semibold tabular-nums">
                $85,000
              </span>
              <Progress value={32} aria-label="Real estate savings progress" />
            </div>
            <div className="flex w-full justify-between">
              <span className="text-sm text-muted-foreground">
                32% achieved
              </span>
              <span className="text-sm font-medium tabular-nums">$27,200</span>
            </div>
          </Item>
        </div>
      </CardContent>
      <CardFooter>
        <CardDescription className="text-center">
          You have not met your targets for this year.
        </CardDescription>
      </CardFooter>
    </Card>
  )
}
