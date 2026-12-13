import * as React from "react"

const css = /* CSS */ `
.ui-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font: inherit;
  font-size: 0.875rem;
  line-height: 1;
  font-weight: 500;
  user-select: none;
}
.ui-label[hidden] {
  display: none;
}
.ui-label:has(:disabled),
:disabled + .ui-label,
[data-disabled="true"] .ui-label {
  opacity: 0.5;
  cursor: not-allowed;
}
`

type LabelProps = React.ComponentProps<"label">

export function Label({ className = "", ...props }: LabelProps) {
  return (
    <>
      <style href="native-label" precedence="components">
        {css}
      </style>
      <label data-slot="label" {...props} className={`ui-label ${className}`} />
    </>
  )
}
