import * as React from "react"

const css = /* CSS */ `
.ui-separator {
  flex-shrink: 0;
  background: var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-separator[aria-orientation="horizontal"] {
  width: 100%;
  height: 1px;
}
.ui-separator[aria-orientation="vertical"] {
  width: 1px;
  align-self: stretch;
}
`

type SeparatorProps = React.ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
}

export function Separator({
  orientation = "horizontal",
  className = "",
  ...props
}: SeparatorProps) {
  return (
    <>
      <style href="native-separator" precedence="components">
        {css}
      </style>
      <div
        role="separator"
        aria-orientation={orientation}
        {...props}
        className={`ui-separator ${className}`}
        data-slot="separator"
      />
    </>
  )
}
