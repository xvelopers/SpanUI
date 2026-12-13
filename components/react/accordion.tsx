import * as React from "react"

const css = /* CSS */ `
.ui-accordion {
  width: 100%;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-accordion details:not(:last-child) {
  border-bottom: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-accordion summary {
  display: flex;
  align-items: center;
  gap: 1rem;
  justify-content: space-between;
  cursor: pointer;
  list-style: none;
  font-weight: 500;
  padding-block: 10px;
  line-height: 22px;
  outline-offset: 3px;
}
.ui-accordion summary:hover {
  text-decoration: underline;
}
.ui-accordion summary::-webkit-details-marker {
  display: none;
}
.ui-accordion summary:after {
  content: "";
  width: 6px;
  height: 6px;
  flex: none;
  margin-inline-end: 5px;
  border: solid var(--muted-foreground, light-dark(#737373, #a1a1a1));
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
  transition: transform 0.2s;
}
.ui-accordion details[open] > summary::after {
  transform: rotate(225deg);
}
.ui-accordion details > :not(summary) {
  margin: 0;
  padding-bottom: 10px;
}
@media (prefers-reduced-motion: reduce) {
  .ui-accordion summary::after {
    transition: none;
  }
}

@supports (interpolate-size: allow-keywords) {
  @media (prefers-reduced-motion: no-preference) {
    .ui-accordion details::details-content {
      interpolate-size: allow-keywords;
      height: 0;
      overflow: clip;
      transition:
        height 0.2s ease,
        content-visibility 0.2s allow-discrete;
    }
    .ui-accordion details[open]::details-content {
      height: auto;
    }
  }
}
`
type Props = React.ComponentProps<"div">
export function Accordion({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-accordion" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-accordion ${className}`}
        data-slot="accordion"
      />
    </>
  )
}
