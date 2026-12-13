"use client"

import * as React from "react"
import css from "../styles/navigation-menu.css?raw"
import { setup } from "../core/menubar"

export function NavigationMenu({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"nav">) {
  const root = React.useRef<HTMLElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-navigation-menu" precedence="components">
        {css}
      </style>
      <nav
        {...props}
        className={`ui-navigation-menu ${className}`}
        data-slot="navigation-menu"
        ref={root}
      />
    </>
  )
}
