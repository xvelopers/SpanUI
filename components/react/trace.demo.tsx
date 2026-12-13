"use client"

import { CircleAlertIcon, CircleCheckIcon, GlobeIcon } from "./icons"

import * as React from "react"

import { Trace } from "./trace"

function mount(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const replay = root.querySelector("button")!
  const steps = root.querySelectorAll("details")
  replay.addEventListener(
    "click",
    () => {
      replay.disabled = true
      steps.forEach((s, i) => {
        s.hidden = true
        s.open = i === 2
      })
      let i = 0
      const timer = setInterval(() => {
        steps[i++].hidden = false
        if (i === steps.length) {
          clearInterval(timer)
          replay.disabled = false
        }
      }, 380)
      signal.addEventListener("abort", () => clearInterval(timer), {
        once: true,
      })
    },
    { signal }
  )
  return () => controller.abort()
}
const styles = /* CSS */ `
.trace-demo {
  width: min(100%, 384px);
  min-width: 0;
  padding-block: 24px;
}
.trace-demo > p {
  margin: 16px 0;
}
.trace-demo > p:first-child {
  margin: 0 0 16px auto;
  width: fit-content;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  padding: 12px 14px;
  border-radius: 24px;
}
.trace-demo .ui-trace {
  grid-template-columns: minmax(0, 1fr);
}
.trace-demo summary {
  list-style: none;
  display: flex;
  gap: 8px;
  align-items: center;
  max-width: 100%;
}
.trace-demo svg {
  flex: none;
}
.trace-demo summary::after {
  content: "";
  width: 5px;
  height: 5px;
  border: solid currentColor;
  border-width: 1px 1px 0 0;
  transform: rotate(45deg);
  flex: none;
}
.trace-demo [open] summary::after {
  transform: rotate(135deg);
}
.trace-demo summary span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.trace-demo pre {
  overflow: auto;
  margin: 0;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  border-radius: 16px;
  font: 12px/18px monospace;
  color: var(--foreground, light-dark(black, white));
  padding: 14px 20px;
}
`

export default function Example() {
  const host = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => mount(host.current!), [])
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
      ref={host}
    >
      <style>{styles}</style>
      <div className="trace-demo">
        <p>Why does pnpm install fail in CI?</p>
        <Trace>
          <details>
            <summary>
              <CircleCheckIcon />
              Thought for 5s
            </summary>
            <div>Check the package manager version and the lockfile.</div>
          </details>
          <details>
            <summary>
              <CircleCheckIcon />
              Ran pnpm --version
            </summary>
            <div>10.9.0</div>
          </details>
          <details open>
            <summary>
              <CircleCheckIcon />
              <span>
                Ran git diff --stat HEAD~1 -- package.json pnpm-lock.yaml
              </span>
            </summary>
            <div>
              <pre>
                package.json | 2 +-
                <br />1 file changed, 1 insertion(+), 1 deletion(-)
              </pre>
            </div>
          </details>
          <details
            style={{ color: "var(--destructive,light-dark(#e7000b,#ff6467))" }}
          >
            <summary>
              <CircleAlertIcon />
              Failed to run pnpm install --frozen-lockfile
            </summary>
            <div>Lockfile is out of date.</div>
          </details>
          <details>
            <summary>
              <GlobeIcon />
              Used 2 sources
            </summary>
            <div>package.json and pnpm-lock.yaml</div>
          </details>
        </Trace>
        <p>
          The last commit bumped a version in package.json without updating
          pnpm-lock.yaml, so the frozen install fails. Run pnpm install locally
          and commit the lockfile.
        </p>
        <button
          type="button"
          style={{
            font: "inherit",
            fontWeight: "500",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            border: "1px solid var(--border,light-dark(#e5e5e5,#ffffff1a))",
            borderRadius: "24px",
            color: "inherit",
            background: "var(--background,light-dark(white,#0a0a0a))",
            padding: "0 10px",
            height: "28px",
            cursor: "pointer",
            boxSizing: "border-box",
          }}
        >
          Replay
        </button>
      </div>
    </div>
  )
}
