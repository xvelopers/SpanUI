"use client"

import * as React from "react"
import css from "../styles/carousel.css?raw"
import { setup } from "../core/carousel"

export function Carousel({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-carousel" precedence="components">
        {css}
      </style>
      <div
        role="region"
        aria-roledescription="carousel"
        {...props}
        className={`ui-carousel ${className}`}
        data-slot="carousel"
        ref={root}
      />
    </>
  )
}
