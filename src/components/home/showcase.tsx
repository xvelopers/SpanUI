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
import { ShowcaseStyles } from "./showcase-styles"
import { useTheme } from "../theme-provider"
import { changeStyle, initial, previewCSS } from "@/lib/create-theme"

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
  const [style, setStyle] = useState(initial.style)
  const { resolvedTheme } = useTheme()
  const preset = changeStyle(initial, style)
  if (preset.mode === "System")
    preset.mode = resolvedTheme === "dark" ? "Dark" : "Light"
  return (
    <>
      <style>{previewCSS(preset, "#home-preview")}</style>
      <section
        id="home-showcase"
        data-style={style}
        className="showcase"
        data-expanded={expanded}
        aria-label="SpanUI component examples"
      >
        <ShowcaseStyles preset={preset} select={setStyle} />
        <div id="home-preview" className="showcase-preview">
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
              <Chat />
              <QrConnect />
              <Payments />
            </div>
            <div className="settings-column">
              <DistributeTrack />
              <AnalyticsCard />
              <NotificationSettings />
              <PowerUsage />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
