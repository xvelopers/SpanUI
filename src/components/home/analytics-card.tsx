import { Card } from "@spanui/react/card"
import { CardHeader } from "@spanui/react/card-header"
import { CardTitle } from "@spanui/react/card-title"
import { CardDescription } from "@spanui/react/card-description"
import { Badge } from "@spanui/react/badge"
import { CardAction } from "@spanui/react/card-action"
import { Button } from "@spanui/react/button"
import { CardContent } from "@spanui/react/card-content"
import { useState } from "react"

const areaPath = "M0 52L18 40L36 46L54 70L72 50L100 49V86H0Z"
const strokePath = "M0 52L18 40L36 46L54 70L72 50L100 49"

export function AnalyticsCard() {
  const [details, setDetails] = useState(false)
  return (
    <Card className="mx-auto w-full max-w-sm data-[size=sm]:pb-0" size="sm">
      <CardHeader>
        <CardTitle>Analytics</CardTitle>
        <CardDescription>
          418.2K Visitors <Badge>+10%</Badge>
        </CardDescription>
        <CardAction>
          <Button
            onClick={() => setDetails(!details)}
            variant="outline"
            size="sm"
          >
            {details ? "Hide Analytics" : "View Analytics"}
          </Button>
        </CardAction>
      </CardHeader>
      {details && <CardContent>38K more visitors than last month.</CardContent>}
      <svg
        viewBox="0 0 100 86"
        preserveAspectRatio="none"
        className="aspect-[1/0.35] w-full text-chart-1"
        role="img"
        aria-label="Visitor trend"
      >
        <path d={areaPath} fill="currentColor" opacity="0.28" />
        <path
          d={strokePath}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </Card>
  )
}
