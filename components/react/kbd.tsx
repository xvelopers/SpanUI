import * as React from "react"

const css = /* CSS */ `
.ui-kbd {
  display: inline-flex;
  box-sizing: border-box;
  width: fit-content;
  min-width: 1.25rem;
  height: 1.25rem;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  padding: 0 0.25rem;
  border-radius: calc(var(--radius, 0.625rem) * 0.6);
  font: inherit;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1rem;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  pointer-events: none;
  user-select: none;
}
.ui-kbd svg {
  width: 0.75rem;
  height: 0.75rem;
}
`

type KbdProps = React.ComponentProps<"kbd">

export function Kbd({ className = "", ...props }: KbdProps) {
  return (
    <>
      <style href="native-kbd" precedence="components">
        {css}
      </style>
      <kbd {...props} className={`ui-kbd ${className}`} data-slot="kbd" />
    </>
  )
}
