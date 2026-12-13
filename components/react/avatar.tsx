"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-avatar {
  display: inline-grid;
  flex: none;
  position: relative;
  place-items: center;
  vertical-align: middle;
  user-select: none;
  isolation: isolate;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--border, light-dark(#e5e5e5, #ffffff1a));
  background: var(--muted, light-dark(#f5f5f5, #262626));
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.875rem;
}
.ui-avatar img {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  object-fit: cover;
}
.ui-avatar[data-size="sm"] {
  width: 1.5rem;
  height: 1.5rem;
  font-size: 0.75rem;
}
.ui-avatar[data-size="lg"] {
  width: 2.5rem;
  height: 2.5rem;
}
.ui-avatar [data-badge] {
  position: absolute;
  inset: auto 0 0 auto;
  width: 30%;
  height: 30%;
  border-radius: 50%;
  background: var(--badge-color, var(--primary, light-dark(black, #e5e5e5)));
  box-shadow: 0 0 0 2px var(--background, light-dark(#fff, #0a0a0a));
}
`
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
