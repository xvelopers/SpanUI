"use client"

import * as React from "react"
import css from "../styles/menubar.css?raw"
import { setup } from "../core/menubar"

export function Menubar({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"nav">) {
  const root = React.useRef<HTMLElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-menubar" precedence="components">
        {css}
      </style>
      <nav
        {...props}
        className={`ui-menubar ${className}`}
        data-slot="menubar"
        ref={root}
      />
    </>
  )
}
