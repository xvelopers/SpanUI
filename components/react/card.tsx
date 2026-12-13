import * as React from "react"

const css = /* CSS */ `
.ui-card {
  --space: 1rem;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  gap: var(--space);
  overflow: hidden;
  background: var(--card, light-dark(white, #171717));
  color: var(--card-foreground, var(--foreground, light-dark(#000, #fafafa)));
  font-size: 0.875rem;
  line-height: 1.25rem;
  border-radius: calc(var(--radius, 0.625rem) * 1.4);
  padding-block: var(--space);
  box-shadow: 0 0 0 1px
    color-mix(
      in srgb,
      var(--foreground, light-dark(#000, #fafafa)) 10%,
      transparent
    );
}
.ui-card[data-size="sm"] {
  --space: 0.75rem;
}
.ui-card[data-size="lg"] {
  --space: 1.5rem;
}
@media (max-width: 420px) {
  .ui-card[data-size="lg"] {
    --space: 1rem;
  }
}
.ui-card[data-size="lg"] > header > :is(h2,h3,strong) {
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: -0.025em;
}
.ui-card > :not(img) {
  padding-inline: var(--space);
}
.ui-card > img:first-child {
  width: 100%;
  object-fit: cover;
}
.ui-card:has(> img:first-child) {
  padding-top: 0;
}
.ui-card > header {
  display: grid;
  align-items: start;
  gap: 4px;
}
.ui-card > header > :is(h2, h3, strong) {
  margin: 0;
  font: inherit;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.375;
}
.ui-card[data-size="sm"] > header > :is(h2, h3, strong) {
  font-size: 0.875rem;
}
.ui-card > header > p {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  margin: 0;
}
.ui-card [data-slot="card-action"] {
  grid-area: 1/2/3/3;
  justify-self: end;
}
.ui-card:has(> footer) {
  padding-bottom: 0;
}
.ui-card > footer > output {
  flex-basis: 100%;
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
}
.ui-card > footer > output:empty {
  display: none;
}
.ui-card > footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: var(--space);
  border-top: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  background: color-mix(
    in srgb,
    var(--muted, light-dark(#f5f5f5, #262626)) 50%,
    transparent
  );
}
`
type Props = React.ComponentProps<"article"> & {
  size?: "default" | "sm" | "lg"
}
export function Card({ size = "default", className = "", ...props }: Props) {
  return (
    <>
      <style href="native-card" precedence="components">
        {css}
      </style>
      <article
        data-size={size}
        {...props}
        className={`ui-card ${className}`}
        data-slot="card"
      />
    </>
  )
}
