"use client"

import * as React from "react"
import css from "../styles/avatar.css?raw"

export function Avatar({
  src,
  alt,
  fallback,
  size = "default",
  badge,
  ...props
}: React.ComponentProps<"span"> & {
  src?: string
  alt: string
  fallback?: string
  size?: "default" | "sm" | "lg"
  badge?: boolean
}) {
  const [failed, setFailed] = React.useState<string>()
  return (
    <>
      <style href="native-avatar" precedence="components">
        {css}
      </style>
      <span
        {...props}
        className={["ui-avatar", props.className].join(" ")}
        role="img"
        aria-label={alt}
        data-size={size}
      >
        {fallback ?? alt.slice(0, 2)}
        {src && src !== failed && (
          <img src={src} alt="" onError={() => setFailed(src)} />
        )}
        {badge && <span data-badge="" />}
      </span>
    </>
  )
}
