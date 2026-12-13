// Layout and card examples adapted from shadcn/ui (MIT, see LICENSE.md).
import { useEffect, useState } from "react"
import { Card } from "@spanui/react/card"
import { Skeleton } from "@spanui/react/skeleton"
import { UIElements } from "./ui-elements"
import { SidebarNav } from "./sidebar-nav"
import { SavingsTargets } from "./savings-targets"
import { ContributionHistory } from "./contribution-history"
import { ClaimableBalance } from "./claimable-balance"
import { DividendIncome } from "./dividend-income"
import { NewMilestone } from "./new-milestone"
import { PayoutThreshold } from "./payout-threshold"
import { AccountAccess, Payments, DistributeTrack } from "./examples"
import { QrConnect } from "./qr-connect"
import { Chat } from "./chat"
import { AnalyticsCard } from "./analytics-card"
import { NotificationSettings } from "./notification-settings"
import { PowerUsage } from "./power-usage"

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const media = matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [query])
  return matches
}

// Faint continuations of the grid on ultra-wide displays.
function SidePreviews() {
  const wide = useMediaQuery("(min-width:2200px)")
  if (!wide) return null
  return (
    <div aria-hidden="true" className="preview-rails">
      {[
        [420, 281, 340, 228, 324],
        [296, 324, 176, 344, 320],
        [264, 340, 288, 306, 330],
        [306, 372, 265, 280, 320],
      ].map((heights, index) => (
        <div key={index}>
          {heights.map((height, i) => (
            <Card key={i} style={{ height }}>
              <Skeleton className="rail-title" />
              <Skeleton className="rail-subtitle" />
              <Skeleton className="rail-body" />
              <div className="rail-actions">
                <Skeleton className="rail-button" />
                <Skeleton className="rail-button" />
              </div>
            </Card>
          ))}
        </div>
      ))}
    </div>
  )
}
export function Showcase() {
  const mobile = useMediaQuery("(max-width:767px)")
  const [expanded, setExpanded] = useState(false)
  return (
    <section
      className="showcase"
      data-expanded={expanded}
      aria-label="SpanUI component examples"
    >
      <SidePreviews />
      <button
        type="button"
        className="preview-toggle"
        aria-expanded={expanded}
        aria-controls="home-examples"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? (
          "Show compact preview"
        ) : (
          <span className="visually-hidden">Expand component examples</span>
        )}
      </button>
      <div
        id="home-examples"
        className="showcase-grid"
        inert={mobile && !expanded}
      >
        <div className="controls-column">
          <UIElements />
          <SidebarNav />
          <SavingsTargets />
        </div>
        <div className="charts-column">
          <ContributionHistory />
          <ClaimableBalance />
          <DividendIncome />
        </div>
        <div className="forms-column">
          <NewMilestone />
          <PayoutThreshold />
          <AccountAccess />
        </div>
        <div className="messages-column">
          <QrConnect />
          <Chat />
          <Payments />
        </div>
        <div className="settings-column">
          <DistributeTrack />
          <AnalyticsCard />
          <NotificationSettings />
          <PowerUsage />
        </div>
      </div>
    </section>
  )
}
