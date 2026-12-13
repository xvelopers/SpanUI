"use client"

import * as React from "react"
import {
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  LoaderCircleIcon,
  TriangleAlertIcon,
  XIcon,
} from "./icons"
import css from "../styles/sonner.css?raw"
import { type Position, mount, toast } from "../core/sonner"
export { toast }

const noticeIcons = {
  success: CircleCheckIcon,
  info: InfoIcon,
  warning: TriangleAlertIcon,
  error: CircleXIcon,
  loading: LoaderCircleIcon,
  dismiss: XIcon,
}
function icon(name: keyof typeof noticeIcons) {
  const ns = "http://www.w3.org/2000/svg"
  const svg = document.createElementNS(ns, "svg")
  svg.setAttribute("viewBox", "0 0 24 24")
  svg.setAttribute("aria-hidden", "true")
  for (const [tag, attrs] of noticeIcons[name].nodes) {
    const node = document.createElementNS(ns, tag)
    for (const [key, value] of Object.entries(attrs))
      node.setAttribute(key, value)
    svg.append(node)
  }
  return svg
}

export function Sonner({
  children,
  position = "top-center",
  limit = 3,
}: React.PropsWithChildren<{ position?: Position; limit?: number }>) {
  const host = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => mount(host.current!, limit, icon), [limit])
  return (
    <>
      <style href="native-sonner" precedence="components">
        {css}
      </style>
      <div className="ui-sonner" data-slot="sonner">
        {children}
        <div ref={host} data-default-position={position} />
      </div>
    </>
  )
}
