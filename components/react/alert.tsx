import * as React from "react"

const css = /* CSS */ `
.ui-alert {
  position: relative;
  display: grid;
  box-sizing: border-box;
  width: 100%;
  gap: 2px;
  border-radius: var(--radius, 0.625rem);
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  padding: 0.5rem 0.625rem;
  background: var(--card, light-dark(white, #171717));
  color: var(--card-foreground, var(--foreground, light-dark(#000, #fafafa)));
  text-align: start;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-alert:has(> svg) {
  grid-template-columns: auto 1fr;
  column-gap: 8px;
}
.ui-alert > svg {
  grid-row: span 2;
  width: 1rem;
  height: 1rem;
  margin-top: 2px;
}
.ui-alert > :is(h2, h3, h4, strong) {
  font: inherit;
  font-weight: 500;
  margin: 0;
}
.ui-alert > p {
  margin: 0;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-alert[data-variant="destructive"],
.ui-alert[data-variant="destructive"] > p {
  color: var(--destructive, light-dark(#dc2626, #ff6467));
}
.ui-alert a {
  color: inherit;
  text-underline-offset: 3px;
}
.ui-alert:has([data-slot="alert-action"]) {
  padding-inline-end: 4.5rem;
}
.ui-alert [data-slot="alert-action"] {
  position: absolute;
  inset-block-start: 8px;
  inset-inline-end: 8px;
}
`
type Props = React.ComponentProps<"div"> & {
  variant?: "default" | "destructive"
}
export function Alert({
  variant = "default",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-alert" precedence="components">
        {css}
      </style>
      <div
        role="alert"
        data-variant={variant}
        {...props}
        className={`ui-alert ${className}`}
        data-slot="alert"
      />
    </>
  )
}
