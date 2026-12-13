"use client"

import * as React from "react"
import css from "../styles/toast.css?raw"
import { setup } from "../core/toast"

export function Toast({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-toast" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-toast ${className}`}
        data-slot="toast"
        ref={root}
      />
    </>
  )
}
