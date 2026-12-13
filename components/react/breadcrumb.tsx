import * as React from "react"

const css = /* CSS */ `
.ui-breadcrumb ol {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  overflow-wrap: anywhere;
}
.ui-breadcrumb li {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.ui-breadcrumb li + li:before {
  content: "";
  width: 5px;
  height: 5px;
  transform: rotate(45deg);
  border: solid currentColor;
  border-width: 1.5px 1.5px 0 0;
  margin-inline: 2px 4px;
}
.ui-breadcrumb:dir(rtl) li + li:before {
  transform: rotate(-135deg);
}
.ui-breadcrumb a {
  color: inherit;
  text-decoration: none;
  transition: color 0.15s;
}
.ui-breadcrumb a:hover,
.ui-breadcrumb [aria-current="page"] {
  color: var(--foreground, light-dark(#000, #fafafa));
}
`
type Props = React.ComponentProps<"nav">
export function Breadcrumb({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-breadcrumb" precedence="components">
        {css}
      </style>
      <nav
        aria-label="Breadcrumb"
        {...props}
        className={`ui-breadcrumb ${className}`}
        data-slot="breadcrumb"
      />
    </>
  )
}
