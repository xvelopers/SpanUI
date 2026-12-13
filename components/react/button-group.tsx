import * as React from "react"

const css = /* CSS */ `
.ui-button-group {
  display: inline-flex;
  align-items: stretch;
  width: fit-content;
  max-width: 100%;
  min-width: 0;
}
.ui-button-group[data-orientation="vertical"] {
  flex-direction: column;
}
.ui-button-group:has(> .ui-button-group) {
  gap: 0.5rem;
}
.ui-button-group > :is(a, span:not([role="separator"])) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  gap: 6px;
  min-width: 2rem;
  height: 2rem;
  padding-inline: 0.625rem;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff26));
  border-radius: var(--radius, 0.625rem);
  font: inherit;
  font-weight: 500;
  line-height: 1.25rem;
  font-size: 0.875rem;
  white-space: nowrap;
  color: inherit;
  text-decoration: none;
}
.ui-button-group > a:hover,
.ui-button-group > span:not([role="separator"]) {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-button-group > [data-variant="secondary"] {
  background-clip: border-box;
}
.ui-button-group:dir(rtl) [data-icon="directional"] {
  transform: scaleX(-1);
}
.ui-button-group > [role="separator"] {
  flex: 0 0 1px;
  align-self: stretch;
  background: var(--border, light-dark(#e5e5e5, #ffffff26));
  margin: 0;
  border: 0;
}
.ui-button-group > :focus-within:not([popover]) {
  position: relative;
  z-index: 1;
}
/* Count only controls. A menu or hidden form field can follow its trigger. */
.ui-button-group[data-orientation="horizontal"] > :nth-child(n+2 of :not([popover], [hidden], [type="hidden"], style)) {
  border-start-start-radius: 0;
  border-end-start-radius: 0;
  &:is([data-variant="outline"], .ui-select, .ui-input, .ui-input-group, a, span):not([role="separator"], [role="separator"] + *) {
    margin-inline-start: -1px;
  }
}
.ui-button-group[data-orientation="horizontal"] > :nth-last-child(n+2 of :not([popover], [hidden], [type="hidden"], style)) {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}
.ui-button-group[data-orientation="vertical"] > :nth-child(n+2 of :not([popover], [hidden], [type="hidden"], style)) {
  border-start-start-radius: 0;
  border-start-end-radius: 0;
  &:is([data-variant="outline"], .ui-select, .ui-input, .ui-input-group, a, span):not([role="separator"], [role="separator"] + *) {
    margin-block-start: -1px;
  }
}
.ui-button-group[data-orientation="vertical"] > :nth-last-child(n+2 of :not([popover], [hidden], [type="hidden"], style)) {
  border-end-start-radius: 0;
  border-end-end-radius: 0;
}
`
type Props = React.ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
}
export function ButtonGroup({
  orientation = "horizontal",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-button-group" precedence="components">
        {css}
      </style>
      <div
        role="group"
        data-orientation={orientation}
        {...props}
        className={`ui-button-group ${className}`}
        data-slot="button-group"
      />
    </>
  )
}
