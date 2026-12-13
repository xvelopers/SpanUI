import * as React from "react"

const css = /* CSS */ `
.ui-typography {
  max-width: 65ch;
  line-height: 1.75;
  color: var(--foreground, light-dark(#000, #fafafa));
  overflow-wrap: anywhere;
}
.ui-typography :is(h1, h2, h3, h4) {
  line-height: 1.2;
  letter-spacing: -0.025em;
  font-weight: 600;
  scroll-margin-top: 5rem;
  margin: 1.5em 0 0.5em;
  text-wrap: balance;
}
.ui-typography h1 {
  font-size: 2.25rem;
  font-weight: 800;
}
.ui-typography h2 {
  font-size: 1.875rem;
  border-bottom: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  padding-bottom: 8px;
}
.ui-typography h3 {
  font-size: 1.5rem;
}
.ui-typography h4 {
  font-size: 1.25rem;
}
.ui-typography p {
  margin: 1.5rem 0 0;
}
.ui-typography > :first-child {
  margin-top: 0;
}
.ui-typography blockquote {
  margin: 1.5rem 0;
  border-inline-start: 2px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  padding-inline-start: 1.5rem;
  font-style: italic;
}
.ui-typography code {
  border-radius: 6px;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  padding: 0.2rem 0.3rem;
  font-size: 0.875em;
  font-weight: 600;
}
.ui-typography :is(small, [data-muted]) {
  font-size: 0.875rem;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-typography [data-lead] {
  font-size: 1.25rem;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-typography a {
  color: inherit;
  font-weight: 500;
  text-underline-offset: 4px;
}
.ui-typography li + li {
  margin-top: 0.5rem;
}

.ui-typography table {
  margin-block: 24px;
  width: 100%;
  border-collapse: collapse;
}
.ui-typography :is(td, th) {
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  padding: 8px 16px;
  text-align: start;
}
.ui-typography tbody tr:nth-child(even) {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
`
type Props = React.ComponentProps<"article">
export function Typography({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-typography" precedence="components">
        {css}
      </style>
      <article
        {...props}
        className={`ui-typography ${className}`}
        data-slot="typography"
      />
    </>
  )
}
