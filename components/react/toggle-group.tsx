"use client"

import * as React from "react"
import css from "../styles/toggle-group.css?raw"
import { setup } from "../core/toggle-group"

export function ToggleGroup({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-toggle-group" precedence="components">
        {css}
      </style>
      <div
        role="group"
        {...props}
        className={`ui-toggle-group ${className}`}
        data-slot="toggle-group"
        ref={root}
      />
    </>
  )
}
