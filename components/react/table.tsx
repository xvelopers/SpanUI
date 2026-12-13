import * as React from "react"

const css = /* CSS */ `
.ui-table {
  position: relative;
  width: 100%;
  overflow-x: auto;
  min-width: 0;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-table table {
  width: 100%;
  border-collapse: collapse;
  caption-side: bottom;
  text-align: start;
}
.ui-table tr {
  border-bottom: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  transition: background 0.15s;
}
.ui-table tbody tr:last-child {
  border: 0;
}
.ui-table :is(tfoot, tr:hover, tr:has([aria-expanded="true"])) {
  background: color-mix(
    in srgb,
    var(--muted, light-dark(#f5f5f5, #262626)) 50%,
    transparent
  );
}
.ui-table tr[data-state="selected"] {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-table :is(td, th) {
  padding: 8px;
  vertical-align: middle;
  white-space: nowrap;
  text-align: start;
}
.ui-table th {
  height: 40px;
  box-sizing: border-box;
  font-weight: 500;
}
.ui-table tfoot {
  border-top: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  font-weight: 500;
}
.ui-table caption {
  margin-top: 16px;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
`
type Props = React.ComponentProps<"div">
export function Table({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-table" precedence="components">
        {css}
      </style>
      <div {...props} className={`ui-table ${className}`} data-slot="table" />
    </>
  )
}
