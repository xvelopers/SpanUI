"use client"

import * as React from "react"
import css from "../styles/chart.css?raw"
import { type Props, layout } from "../core/chart"

export function Chart({
  data,
  label,
  type = "bar",
  domainMax,
  color = "var(--chart-1,#2563eb)",
}: Props) {
  const plot = layout(data, domainMax)
  const [hint, setHint] = React.useState("")
  return (
    <>
      <style href="native-chart" precedence="components">
        {css}
      </style>
      <figure className="ui-chart">
        <figcaption>
          {label}
          <output>{hint}</output>
        </figcaption>
        <svg viewBox="0 0 320 170" role="group" aria-label={label}>
          {[24, 54, 84, 114, 144].map((y) => (
            <line key={y} x1={0} x2={320} y1={y} y2={y} />
          ))}
          {type === "area" && (
            <polygon points={plot.area} fill={color} opacity=".15" />
          )}
          {type !== "bar" && (
            <polyline
              points={plot.line}
              stroke={color}
              fill="none"
              strokeWidth="2"
            />
          )}
          {plot.points.map((d, i) => (
            <g
              key={i}
              tabIndex={0}
              role="img"
              aria-label={d.label + " " + d.value}
              fill={color}
              onPointerEnter={() => setHint(d.label + " · " + d.value)}
              onPointerLeave={() => setHint("")}
              onFocus={() => setHint(d.label + " · " + d.value)}
              onBlur={() => setHint("")}
            >
              {type === "bar" ? (
                <rect
                  x={d.x - plot.width / 2}
                  y={Math.min(d.y, plot.zero)}
                  rx={4}
                  width={plot.width}
                  height={Math.abs(plot.zero - d.y)}
                />
              ) : (
                <circle cx={d.x} cy={d.y} r={4} />
              )}
              <text x={d.x} y={164} textAnchor="middle">
                {d.label}
              </text>
            </g>
          ))}
        </svg>
      </figure>
    </>
  )
}
