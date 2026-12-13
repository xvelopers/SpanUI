import { Card } from "@spanui/react/card"
import { CardHeader } from "@spanui/react/card-header"
import { CardDescription } from "@spanui/react/card-description"
import { CardTitle } from "@spanui/react/card-title"
import { Badge } from "@spanui/react/badge"
import { CardContent } from "@spanui/react/card-content"
import { Item } from "@spanui/react/item"
import { Separator } from "@spanui/react/separator"
import { CardFooter } from "@spanui/react/card-footer"

const netRoyalties = 1248.75
const processingFee = 37.46
const totalClaimable = netRoyalties - processingFee

const formatCurrency = (amount: number) =>
  amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

export function ClaimableBalance() {
  return (
    <Card>
      <CardHeader>
        <CardDescription>Claimable Balance</CardDescription>
        <CardTitle className="balance-total">
          ${formatCurrency(totalClaimable)}
        </CardTitle>
        <Badge variant="outline">
          <span className="balance-status" />
          Pending Setup
        </Badge>
      </CardHeader>
      <CardContent className="balance-content">
        <Item variant="muted" className="metric-panel">
          <div className="metric-stack">
            <div className="metric-row">
              <span className="caption">Net Royalties</span>
              <span className="metric-value">
                ${formatCurrency(netRoyalties)}
              </span>
            </div>
            <div className="metric-row">
              <span className="caption">Processing Fee</span>
              <span className="metric-value">
                -${formatCurrency(processingFee)}
              </span>
            </div>
            <Separator />
            <div className="metric-row">
              <span className="caption">Total Ready to Claim</span>
              <span className="metric-total">
                ${formatCurrency(totalClaimable)} USD
              </span>
            </div>
          </div>
        </Item>
      </CardContent>
      <CardFooter>
        <CardDescription>
          Once your bank is connected, balances over $10.00 are automatically
          eligible for monthly distribution on the 15th of each month.
        </CardDescription>
      </CardFooter>
    </Card>
  )
}
