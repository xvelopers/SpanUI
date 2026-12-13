"use client"

import * as React from "react"
import css from "../styles/sidebar.css?raw"
import { setup } from "../core/sidebar"

export function Sidebar({
  className = "",
  collapsible = "icon",
  ...props
}: React.ComponentPropsWithoutRef<"aside"> & {
  collapsible?: "icon" | "offcanvas" | "none"
}) {
  const root = React.useRef<HTMLElement>(null)
  React.useEffect(() => setup(root.current!), [collapsible])
  return (
    <>
      <style href="native-sidebar" precedence="components">
        {css}
      </style>
      <aside
        {...props}
        className={`ui-sidebar ${className}`}
        data-slot="sidebar"
        data-collapsible={collapsible}
        ref={root}
      />
    </>
  )
}
