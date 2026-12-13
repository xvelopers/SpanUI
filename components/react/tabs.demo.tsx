import * as React from "react"

import { Tabs } from "./tabs"

const styles = /* CSS */ `
.project-panel {
  padding: 16px;
  border-radius: 14px;
  box-shadow: 0 0 0 1px var(--border, light-dark(#e5e5e5, #ffffff1a));
  background: var(--card, light-dark(white, #171717));
}
.project-panel strong {
  font-weight: 500;
  font-size: 16px;
  line-height: 22px;
}
.project-panel p {
  margin: 4px 0 0;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.project-panel p + p {
  margin-top: 16px;
}
`

export default function Example() {
  return (
    <div
      style={{
        width: "100%",
        minWidth: "0",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        justifyItems: "center",
        gap: "12px",
        fontSize: "14px",
        lineHeight: "20px",
      }}
    >
      <style>{styles}</style>
      <Tabs style={{ width: "min(100%,400px)" }}>
        <div role="tablist" aria-label="Project">
          <button type="button" role="tab">
            Overview
          </button>
          <button type="button" role="tab">
            Analytics
          </button>
          <button type="button" role="tab">
            Reports
          </button>
          <button type="button" role="tab">
            Settings
          </button>
        </div>
        <div role="tabpanel" className="project-panel">
          <strong>Overview</strong>
          <p>
            View your key metrics and recent project activity. Track progress
            across all your active projects.
          </p>
          <p>You have 12 active projects and 3 pending tasks.</p>
        </div>
        <div role="tabpanel" className="project-panel" hidden>
          <strong>Analytics</strong>
          <p>Track performance and user engagement across all projects.</p>
          <p>Page views are up 24% this month.</p>
        </div>
        <div role="tabpanel" className="project-panel" hidden>
          <strong>Reports</strong>
          <p>Generate and download reports for your team.</p>
          <p>3 reports are ready to download.</p>
        </div>
        <div role="tabpanel" className="project-panel" hidden>
          <strong>Settings</strong>
          <p>Manage project preferences and notifications.</p>
          <p>Notifications are enabled.</p>
        </div>
      </Tabs>
    </div>
  )
}
