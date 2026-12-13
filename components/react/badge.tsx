import * as React from "react"

const css = /* CSS */ `
.ui-badge {
  --badge-danger: var(--destructive, light-dark(#dc2626, #ff6467));
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  height: 1.25rem;
  width: fit-content;
  padding: 0.125rem 0.5rem;
  gap: 0.25rem;
  overflow: hidden;
  font: inherit;
  font-weight: 500;
  line-height: 1rem;
  font-size: 0.75rem;
  white-space: nowrap;
  border-radius: calc(var(--radius, 0.625rem) + 1rem);
  border: 1px solid transparent;
  transition:
    background-color 0.15s,
    color 0.15s;
}
.ui-badge[data-variant="default"] {
  background: var(--primary, light-dark(#000, #e5e5e5));
  color: var(--primary-foreground, light-dark(#fafafa, #171717));
}
.ui-badge[data-variant="secondary"] {
  background: var(--secondary, light-dark(#f5f5f5, #262626));
  color: var(--secondary-foreground, light-dark(#171717, #fafafa));
}
.ui-badge[data-variant="destructive"] {
  background: color-mix(in oklab, var(--badge-danger) 10%, transparent);
  color: var(--badge-danger);
}
.dark .ui-badge[data-variant="destructive"] {
  background: color-mix(in oklab, var(--badge-danger) 20%, transparent);
}
.ui-badge[data-variant="outline"] {
  border-color: var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-badge[data-variant="ghost"]:hover {
  background: var(--muted, light-dark(#f5f5f5, #262626));
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-badge[data-variant="link"]:hover {
  text-decoration: underline;
  text-underline-offset: 0.25rem;
}
.ui-badge:has([data-icon="inline-end"]) {
  padding-inline-end: 0.375rem;
}
.ui-badge:has([data-icon="inline-start"]) {
  padding-inline-start: 0.375rem;
}
.ui-badge > svg {
  width: 0.75rem;
  height: 0.75rem;
  pointer-events: none;
}
.ui-badge:focus-visible {
  outline: 0;
  border-color: var(--ring, light-dark(#a1a1a1, #737373));
  box-shadow: 0 0 0 3px
    color-mix(
      in oklab,
      var(--ring, light-dark(#a1a1a1, #737373)) 50%,
      transparent
    );
}
.ui-badge[aria-invalid="true"] {
  border-color: var(--destructive, light-dark(#dc2626, #ff6467));
  box-shadow: 0 0 0 3px light-dark(#dc262633, #ff646766);
}
@media (forced-colors: active) {
  .ui-badge:focus-visible {
    outline: 2px solid Highlight;
  }
}
`

type BadgeProps = React.ComponentProps<"span"> & {
  variant?:
    | "default"
    | "secondary"
    | "destructive"
    | "outline"
    | "ghost"
    | "link"
}

export function Badge({
  variant = "default",
  className = "",
  ...props
}: BadgeProps) {
  return (
    <>
      <style href="native-badge" precedence="components">
        {css}
      </style>
      <span
        data-variant={variant}
        {...props}
        className={`ui-badge ${className}`}
        data-slot="badge"
      />
    </>
  )
}
