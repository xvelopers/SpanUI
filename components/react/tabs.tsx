"use client"

import * as React from "react"
import { setupTabs } from "../core/tabs"
import css from "../styles/tabs.css?raw"

export function Tabs({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setupTabs(root.current!), [])
  return (
    <>
      <style href="native-tabs" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-tabs ${className}`}
        data-slot="tabs"
        ref={root}
      />
    </>
  )
}
