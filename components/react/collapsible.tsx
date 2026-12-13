import * as React from "react"

const css = /* CSS */ `
.ui-collapsible {
  width: 100%;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-collapsible > summary {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: space-between;
  font-weight: 500;
  cursor: pointer;
}
.ui-collapsible > summary::-webkit-details-marker {
  display: none;
}
.ui-collapsible > summary::after {
  content: "";
  width: 6px;
  height: 6px;
  margin: 6px;
  border: solid currentColor;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
  transition: transform 0.15s;
}
.ui-collapsible[open] > summary:after {
  transform: rotate(225deg);
}
.ui-collapsible > summary + * {
  margin-top: 12px;
}

@supports (interpolate-size: allow-keywords) {
  @media (prefers-reduced-motion: no-preference) {
    .ui-collapsible::details-content {
      interpolate-size: allow-keywords;
      height: 0;
      overflow: clip;
      transition:
        height 0.2s ease,
        content-visibility 0.2s allow-discrete;
    }
    .ui-collapsible[open]::details-content {
      height: auto;
    }
  }
}
`
type Props = React.ComponentProps<"details">
export function Collapsible({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-collapsible" precedence="components">
        {css}
      </style>
      <details
        {...props}
        className={`ui-collapsible ${className}`}
        data-slot="collapsible"
      />
    </>
  )
}
