import * as React from "react"

const css = /* CSS */ `
.ui-item {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  width: 100%;
  font-size: 0.875rem;
  line-height: 1.25rem;
  border-radius: var(--radius, 0.625rem);
  padding: 10px 12px;
  border: 1px solid transparent;
}
.ui-item[data-size="xs"] {
  gap: 8px;
  padding: 8px 10px;
}
.ui-item[data-variant="outline"] {
  border-color: var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-item[data-variant="muted"] {
  background: color-mix(
    in srgb,
    var(--muted, light-dark(#f5f5f5, #262626)) 50%,
    transparent
  );
}
.ui-item > :is(header, footer) {
  display: flex;
  flex-basis: 100%;
  align-items: center;
  justify-content: space-between;
}
.ui-item > div:first-of-type {
  flex: 1;
  min-width: 0;
}
.ui-item > img {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 6px;
}
.ui-item[data-size="sm"] > img {
  width: 32px;
  height: 32px;
}
.ui-item[data-size="xs"] > img {
  width: 24px;
  height: 24px;
}
.ui-item strong {
  font-weight: 500;
}
.ui-item p {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  margin: 4px 0 0;
  line-height: 1.5;
}
.ui-item[data-size="xs"] p {
  font-size: 0.75rem;
  margin: 0;
}
`
type Props = React.ComponentProps<"div"> & {
  variant?: "default" | "outline" | "muted"
  size?: "default" | "sm" | "xs"
}
export function Item({
  variant = "default",
  size = "default",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-item" precedence="components">
        {css}
      </style>
      <div
        data-variant={variant}
        data-size={size}
        {...props}
        className={`ui-item ${className}`}
        data-slot="item"
      />
    </>
  )
}
