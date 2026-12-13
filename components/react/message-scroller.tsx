"use client"

import * as React from "react"
import css from "../styles/message-scroller.css?raw"
import { setup } from "../core/message-scroller"

export function MessageScroller({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-message-scroller" precedence="components">
        {css}
      </style>
      <div
        role="log"
        tabIndex={0}
        {...props}
        className={`ui-message-scroller ${className}`}
        data-slot="message-scroller"
        ref={root}
      />
    </>
  )
}
