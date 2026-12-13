import * as React from "react"

const css = /* CSS */ `
.ui-bubble {
  display: flex;
  flex-direction: column;
  width: fit-content;
  max-width: 80%;
  gap: 4px;
  font-size: 0.875rem;
  line-height: 1.25rem;
  overflow-wrap: anywhere;
}
.ui-bubble[data-align="end"] {
  margin-inline-start: auto;
  align-items: end;
}
.ui-bubble > :first-child {
  border-radius: 1.5rem;
  background: var(--primary, light-dark(black, #e5e5e5));
  color: var(--primary-foreground, light-dark(#fafafa, #171717));
  padding: 12px 14px;
  margin: 0;
}
.ui-bubble[data-variant="muted"] > :first-child {
  background: var(--muted, light-dark(#f5f5f5, #262626));
  color: var(--foreground, light-dark(#000, #fafafa));
}
.ui-bubble[data-variant="outline"] > :first-child {
  background: transparent;
  color: inherit;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-bubble[data-variant="ghost"] > :first-child {
  background: transparent;
  color: inherit;
  padding: 0;
}
.ui-bubble footer {
  display: flex;
  gap: 4px;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.75rem;
}
.ui-bubble footer button {
  font: inherit;
  border-radius: 999px;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  background: var(--background, light-dark(#fff, #0a0a0a));
  color: inherit;
}
.ui-bubble footer button[aria-pressed="true"] {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
`
type Props = React.ComponentProps<"div"> & {
  align?: "start" | "end"
  variant?: "default" | "muted" | "outline" | "ghost"
}
export function Bubble({
  align = "start",
  variant = "default",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-bubble" precedence="components">
        {css}
      </style>
      <div
        data-align={align}
        data-variant={variant}
        {...props}
        className={`ui-bubble ${className}`}
        data-slot="bubble"
      />
    </>
  )
}
