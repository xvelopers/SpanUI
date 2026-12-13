import { Grid } from "@/generated/layouts/grid"
import { Card } from "@spanui/react/card"
import { CardHeader } from "@spanui/react/card-header"
import { CardTitle } from "@spanui/react/card-title"
import { CardDescription } from "@spanui/react/card-description"
import { CardContent } from "@spanui/react/card-content"
import { Separator } from "@spanui/react/separator"

const chartData = [
  { hour: "6a", usage: 1.2 },
  { hour: "8a", usage: 2.8 },
  { hour: "10a", usage: 3.1 },
  { hour: "12p", usage: 2.4 },
  { hour: "2p", usage: 3.4 },
  { hour: "4p", usage: 2.9 },
  { hour: "6p", usage: 3.8 },
  { hour: "8p", usage: 3.2 },
]

export function PowerUsage() {
  const maxUsage = Math.max(...chartData.map((item) => item.usage))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Power Usage</CardTitle>
        <CardDescription>Whole Home</CardDescription>
      </CardHeader>
      <CardContent className="power-content">
        <div
          className="power-chart"
          role="img"
          aria-label="Power usage by hour"
        >
          {chartData.map((item) => (
            <div key={item.hour} className="power-column">
              <div
                className="power-bar"
                style={{ height: `${(item.usage / maxUsage) * 100}%` }}
              />
              <span className="chart-label">{item.hour}</span>
            </div>
          ))}
        </div>
        <Separator />
        <Grid columns={2}>
          <div className="power-reading">
            <span className="caption">Currently Using</span>
            <span className="power-value">3.4 kW</span>
          </div>
          <div className="power-reading">
            <span className="caption">Solar Gen</span>
            <span className="power-value">+1.2 kW</span>
          </div>
        </Grid>
      </CardContent>
    </Card>
  )
}
