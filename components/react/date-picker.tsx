"use client"

import * as React from "react"
import { Calendar } from "./calendar"
import css from "../styles/date-picker.css?raw"
import { setup } from "../core/date-picker"

export function DatePicker({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-date-picker" precedence="components">
        {css}
      </style>
      <Calendar
        {...props}
        className={`ui-date-picker ${className}`}
        data-slot="date-picker"
        ref={root}
      />
    </>
  )
}
