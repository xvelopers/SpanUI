"use client"

import * as React from "react"
import css from "../styles/resizable.css?raw"
import { setup } from "../core/resizable"

export function Resizable({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-resizable" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-resizable ${className}`}
        data-slot="resizable"
        ref={root}
      />
    </>
  )
}
