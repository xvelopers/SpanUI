"use client"

import * as React from "react"
import css from "../styles/code-block.css?raw"
import { setup } from "../core/code-block"

export function CodeBlock({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"figure">) {
  const root = React.useRef<HTMLElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-code-block" precedence="components">
        {css}
      </style>
      <figure
        {...props}
        className={`ui-code-block ${className}`}
        data-slot="code-block"
        ref={root}
      />
    </>
  )
}
