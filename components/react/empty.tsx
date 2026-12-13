import * as React from "react"

const css = /* CSS */ `
.ui-empty {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 1.5rem;
  width: 100%;
  gap: 1rem;
  min-width: 0;
  border-radius: calc(var(--radius, 0.625rem) * 1.4);
  font-size: 0.875rem;
  line-height: 1.25rem;
  text-wrap: balance;
}
.ui-empty > header {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 0.5rem;
  max-width: 24rem;
}
.ui-empty :is(h2, h3) {
  margin: 0;
  font: inherit;
  font-weight: 500;
  letter-spacing: -0.025em;
}
.ui-empty p {
  margin: 0;
  line-height: 1.625;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-empty a {
  color: inherit;
  text-underline-offset: 4px;
}
.ui-empty header > svg {
  width: 1rem;
  height: 1rem;
  padding: 8px;
  border-radius: var(--radius, 0.625rem);
  background: var(--muted, light-dark(#f5f5f5, #262626));
  margin-bottom: 8px;
}
`
type Props = React.ComponentProps<"section">
export function Empty({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-empty" precedence="components">
        {css}
      </style>
      <section
        {...props}
        className={`ui-empty ${className}`}
        data-slot="empty"
      />
    </>
  )
}
