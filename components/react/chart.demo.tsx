"use client"

import * as React from "react"

import { Chart } from "./chart"

const visitors = [
  [222, 150],
  [97, 180],
  [167, 120],
  [242, 260],
  [373, 290],
  [301, 340],
  [245, 180],
  [409, 320],
  [59, 110],
  [261, 190],
  [327, 350],
  [292, 210],
  [342, 380],
  [137, 220],
  [120, 170],
  [138, 190],
  [446, 360],
  [364, 410],
  [243, 180],
  [89, 150],
  [137, 200],
  [224, 170],
  [138, 230],
  [387, 290],
  [215, 250],
  [75, 130],
  [383, 420],
  [122, 180],
  [315, 240],
  [454, 380],
]
const series = (index: number) =>
  visitors.map((row, i) => ({ label: "Apr " + (i + 1), value: row[index] }))
const desktop = series(0),
  mobile = series(1)
function mount(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const buttons = root.querySelectorAll("button")
  const panels = root.querySelectorAll<HTMLElement>(".visitors-demo > div")
  buttons.forEach((button, index) =>
    button.addEventListener(
      "click",
      () =>
        buttons.forEach((b, i) => {
          b.setAttribute("aria-pressed", String(index === i))
          panels[i].hidden = i !== index
        }),
      { signal }
    )
  )
  return () => controller.abort()
}
const styles = /* CSS */ `
.visitors-demo {
  width: 100%;
  min-width: 0;
}
.visitors-demo header {
  display: flex;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.visitors-demo header > div {
  flex: 1 1 270px;
  display: grid;
  align-content: center;
  padding: 24px;
}
.visitors-demo strong {
  font-weight: 500;
  line-height: 24px;
  font-size: 16px;
}
.visitors-demo span {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.visitors-demo button {
  display: grid;
  text-align: start;
  padding: 22px 32px;
  cursor: pointer;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12px;
  border: 0;
  border-inline-start: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  flex: 1 0 0;
  max-width: 144px;
}
.visitors-demo button[aria-pressed="true"] {
  background: color-mix(
    in srgb,
    var(--muted, light-dark(#f5f5f5, #262626)) 55%,
    transparent
  );
}
.visitors-demo b {
  font-size: 30px;
  line-height: 34px;
}
.visitors-demo .ui-chart {
  box-sizing: border-box;
  position: relative;
  max-width: none;
  padding: 6px 36px 31px;
}
.visitors-demo figcaption {
  position: absolute;
  font-size: 0;
  top: 4px;
}
.visitors-demo output {
  font-size: 13px;
}
.visitors-demo text {
  font:
    7px Geist,
    system-ui;
}
.visitors-demo g:not(:nth-of-type(4n + 2)) text {
  display: none;
}
.visitors-demo line {
  opacity: 0.55;
}
.visitors-demo rect {
  rx: 0;
}
@media (max-width: 460px) {
  .visitors-demo button {
    padding: 8px 16px;
    max-width: none;
  }
  .visitors-demo .ui-chart {
    padding-inline: 16px;
  }
  .visitors-demo text {
    font-size: 10px;
  }
  .visitors-demo g:not(:nth-of-type(8n + 2)) text {
    display: none;
  }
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
      <section className="visitors-demo">
        <header>
          <div>
            <strong>Bar Chart - Interactive</strong>
            <span>Showing total visitors for the last 30 days</span>
          </div>
          <button type="button" aria-pressed="true">
            <span>Desktop</span>
            <b>7,324</b>
          </button>
          <button type="button" aria-pressed="false">
            <span>Mobile</span>
            <b>7,250</b>
          </button>
        </header>
        <div>
          <Chart
            domainMax={660}
            data={desktop}
            label="Desktop"
            color="var(--chart-1,#2b7fff)"
          />
        </div>
        <div hidden>
          <Chart
            domainMax={660}
            data={mobile}
            label="Mobile"
            color="var(--chart-2,#155dfc)"
          />
        </div>
      </section>
    </div>
  )
}
