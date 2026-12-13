import * as React from "react"

const css = /* CSS */ `
.ui-segmented-control {
  --segment-fg: var(--foreground, light-dark(#171717, #fafafa));
  --segment-bg: var(--background, light-dark(#fff, #0a0a0a));
  --segment-radius: var(--radius, 0.625rem);
  --segment-padding: 1rem;
  --segment-height: 1.75rem;
  box-sizing: border-box;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 0.25rem;
  width: fit-content;
  min-inline-size: 0;
  max-width: 100%;
  margin: 0;
  border: 0;
  border-radius: calc(var(--segment-radius) * 1.4);
  padding: 0.25rem;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  color: var(--segment-fg);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.25rem;
  vertical-align: middle;
}
.ui-segmented-control[data-size="sm"] {
  --segment-padding: 0.625rem;
  --segment-height: 1.5rem;
  font-size: 0.8125rem;
}
.ui-segmented-control[data-size="lg"] {
  --segment-padding: 1.25rem;
  --segment-height: 2.25rem;
  font-size: 1rem;
}
.ui-segmented-control[data-full-width] {
  width: 100%;
}
.ui-segmented-control[data-full-width] > :is(label, a) {
  flex: 1 1 0;
}
.ui-segmented-control > :is(label, a) {
  position: relative;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  min-height: var(--segment-height);
  min-width: 0;
  padding: 0.125rem var(--segment-padding);
  border-radius: var(--segment-radius);
  color: color-mix(in oklab, var(--segment-fg) 75%, transparent);
  font: inherit;
  text-align: center;
  text-decoration: none;
  overflow-wrap: anywhere;
  cursor: pointer;
  user-select: none;
}
.ui-segmented-control > label > :is(input[type="radio"], input[type="checkbox"]) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: inherit;
}
.ui-segmented-control > :is(label, a) > svg {
  width: 1.125em;
  height: 1.125em;
  flex-shrink: 0;
}
.ui-segmented-control > :is(label, a):hover {
  color: var(--segment-fg);
}
.ui-segmented-control > :is(label:has(> input:checked), a[aria-current="page"]) {
  background: var(--segment-bg);
  color: var(--segment-fg);
  box-shadow: 0 1px 3px #0002, 0 1px 2px -1px #0001;
}
.ui-segmented-control > :is(label:has(> input:focus-visible), a:focus-visible) {
  outline: 2px solid var(--ring, currentColor);
  outline-offset: 1px;
}
.ui-segmented-control > label:has(> input:disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}
@media (forced-colors: active) {
  .ui-segmented-control > :is(label:has(> input:checked), a[aria-current="page"]) {
    border: 2px solid Highlight;
  }
  .ui-segmented-control > label:has(> input:disabled) {
    color: GrayText;
    opacity: 1;
  }
}
`

type Props = React.ComponentPropsWithoutRef<"fieldset"> & {
  as?: "fieldset" | "nav"
  size?: "sm" | "md" | "lg"
  fullWidth?: boolean
}

export function SegmentedControl({
  as: Root = "fieldset",
  size = "md",
  fullWidth = false,
  className = "",
  disabled,
  ...props
}: Props) {
  return (
    <>
      <style href="native-segmented-control" precedence="components">
        {css}
      </style>
      <Root
        {...props}
        disabled={Root === "fieldset" ? disabled : undefined}
        className={`ui-segmented-control ${className}`}
        data-slot="segmented-control"
        data-size={size}
        data-full-width={fullWidth || undefined}
      />
    </>
  )
}
