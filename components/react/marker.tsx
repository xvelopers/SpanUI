import * as React from "react"

const css = /* CSS */ `
.ui-marker {
  display: flex;
  align-items: center;
  min-height: 1rem;
  width: 100%;
  gap: 8px;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-marker svg {
  width: 1rem;
  height: 1rem;
}
.ui-marker a {
  color: inherit;
  text-underline-offset: 3px;
}
.ui-marker[data-variant="separator"]::before,
.ui-marker[data-variant="separator"]::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--border, light-dark(#e5e5e5, #ffffff1a));
  margin-inline: 4px;
}
.ui-marker[data-variant="bordered"] {
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
}
`
type Props = React.ComponentProps<"div"> & {
  variant?: "default" | "separator" | "bordered"
}
export function Marker({
  variant = "default",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-marker" precedence="components">
        {css}
      </style>
      <div
        data-variant={variant}
        {...props}
        className={`ui-marker ${className}`}
        data-slot="marker"
      />
    </>
  )
}
