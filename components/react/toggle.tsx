"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-toggle {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  height: 2rem;
  min-width: 2rem;
  padding: 0 0.625rem;
  background: transparent;
  color: var(--foreground, inherit);
  font: inherit;
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 500;
  white-space: nowrap;
  border: 0 solid transparent;
  border-radius: var(--radius, 0.625rem);
  outline: none;
  transition:
    background-color 0.15s,
    color 0.15s,
    box-shadow 0.15s,
    border-color 0.15s;
}
.ui-toggle[data-variant="outline"] {
  border: 1px solid var(--input, light-dark(#e5e5e5, #ffffff26));
}
.ui-toggle[data-size="sm"] {
  height: 1.75rem;
  min-width: 1.75rem;
  border-radius: min(calc(var(--radius, 0.625rem) * 0.8), 12px);
  font-size: 0.8rem;
  line-height: 1.75;
}
.ui-toggle[data-size="lg"] {
  height: 2.25rem;
  min-width: 2.25rem;
}
.ui-toggle:has([data-icon="inline-start"]) {
  padding-inline-start: 0.5rem;
}
.ui-toggle:has([data-icon="inline-end"]) {
  padding-inline-end: 0.5rem;
}
.ui-toggle[data-size="sm"]:has([data-icon="inline-start"]) {
  padding-inline-start: 0.375rem;
}
.ui-toggle[data-size="sm"]:has([data-icon="inline-end"]) {
  padding-inline-end: 0.375rem;
}
.ui-toggle svg {
  pointer-events: none;
  flex-shrink: 0;
}
.ui-toggle svg:not([class*="size-"]) {
  width: 1rem;
  height: 1rem;
}
.ui-toggle[data-size="sm"] svg:not([class*="size-"]) {
  width: 0.875rem;
  height: 0.875rem;
}
.ui-toggle:is(:hover, [aria-pressed="true"]) {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-toggle:focus-visible {
  border-color: var(--ring, #a1a1a1);
  box-shadow: 0 0 0 3px
    color-mix(in oklab, var(--ring, #a1a1a1) 50%, transparent);
}
.ui-toggle[aria-invalid="true"] {
  border-color: var(--destructive, #dc2626);
  box-shadow: 0 0 0 3px #dc262633;
}
.ui-toggle:disabled {
  pointer-events: none;
  opacity: 0.5;
}
@media (forced-colors: active) {
  .ui-toggle:focus-visible {
    outline: 2px solid Highlight;
  }
  .ui-toggle[aria-pressed="true"] {
    border: 2px solid ButtonText;
  }
}
`

type ToggleProps = React.ComponentProps<"button"> & {
  variant?: "default" | "outline"
  size?: "default" | "sm" | "lg"
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
}

export function Toggle({
  variant = "default",
  size = "default",
  pressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
  className = "",
  type = "button",
  ...props
}: ToggleProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultPressed)
  const active = pressed ?? uncontrolled
  return (
    <>
      <style href="native-toggle" precedence="components">
        {css}
      </style>
      <button
        {...props}
        type={type}
        className={`ui-toggle ${className}`}
        data-slot="toggle"
        data-variant={variant}
        data-size={size}
        aria-pressed={active}
        data-pressed={active ? "" : undefined}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          if (pressed === undefined) setUncontrolled(!active)
          onPressedChange?.(!active)
        }}
      />
    </>
  )
}
