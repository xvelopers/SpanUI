import * as React from "react"

const css = /* CSS */ `
.ui-trace {
  display: grid;
  gap: 8px;
  width: 100%;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-trace summary {
  cursor: pointer;
  width: fit-content;
  border-radius: 6px;
}
.ui-trace summary:hover {
  color: var(--foreground, light-dark(#000, #fafafa));
}
.ui-trace details > :not(summary) {
  border-inline-start: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  padding-inline-start: 14px;
  margin: 8px 0 0 4px;
}
.ui-trace a {
  color: inherit;
  text-underline-offset: 3px;
}
.ui-trace strong {
  font-weight: 500;
  color: var(--foreground, light-dark(#000, #fafafa));
}
`
type Props = React.ComponentProps<"div">
export function Trace({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-trace" precedence="components">
        {css}
      </style>
      <div {...props} className={`ui-trace ${className}`} data-slot="trace" />
    </>
  )
}
