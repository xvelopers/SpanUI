"use client"

import * as React from "react"
import css from "../styles/calendar.css?raw"
import selectCss from "../styles/select.css?raw"
import { setup } from "../core/calendar"

export function Calendar({
  ref,
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-calendar" precedence="components">
        {css}
      </style>
      <style href="native-select" precedence="components">
        {selectCss}
      </style>
      <div
        data-slot="calendar"
        {...props}
        className={`ui-calendar ${className}`}
        ref={root}
      />
    </>
  )
}
