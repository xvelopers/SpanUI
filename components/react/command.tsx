"use client"

import * as React from "react"
import { setupCommand } from "../core/command"
import css from "../styles/command.css?raw"

export function Command({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setupCommand(root.current!), [])
  return (
    <>
      <style href="native-command" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-command ${className}`}
        data-slot="command"
        ref={root}
      />
    </>
  )
}
