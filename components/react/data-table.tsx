"use client"

import * as React from "react"
import css from "../styles/data-table.css?raw"
import { setup } from "../core/data-table"

export function DataTable({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-data-table" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-data-table ${className}`}
        data-slot="data-table"
        ref={root}
      />
    </>
  )
}
