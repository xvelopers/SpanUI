"use client"

import * as React from "react"

import { setupTabs } from "../core/tabs"

const css = /* CSS */ `
.ui-tabs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 100%;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-tabs [role="tablist"] {
  box-sizing: border-box;
  display: inline-flex;
  align-self: start;
  align-items: center;
  min-height: 2rem;
  padding: 3px;
  border-radius: var(--radius, 0.625rem);
  background: var(--muted, light-dark(#f5f5f5, #262626));
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-tabs [role="tab"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  gap: 6px;
  min-width: 2rem;
  height: 2rem;
  padding-inline: 0.625rem;
  border: 1px solid transparent;
  border-radius: var(--radius, 0.625rem);
  font: inherit;
  font-weight: 500;
  line-height: 1.25rem;
  font-size: 0.875rem;
  white-space: nowrap;
  color: inherit;
  background: transparent;
  text-decoration: none;
}
.ui-tabs [role="tab"]:not(:disabled):hover {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-tabs [role="tab"]:disabled {
  opacity: 0.5;
  pointer-events: none;
}
.ui-tabs [role="tab"] {
  padding: 2px 6px;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  height: 1.625rem;
  flex: 1;
}
.ui-tabs [role="tab"][aria-selected="true"] {
  background: var(--background, light-dark(#fff, #0a0a0a));
  color: var(--foreground, light-dark(#000, #fafafa));
  box-shadow: 0 1px 3px #0001;
}
.ui-tabs[data-variant="line"] [role="tablist"] {
  background: transparent;
}
.ui-tabs[data-variant="line"] [aria-selected="true"] {
  border-bottom-color: var(--primary, light-dark(black, #e5e5e5));
  border-radius: 0;
  box-shadow: none;
}
.ui-tabs:has([aria-orientation="vertical"]) {
  flex-direction: row;
}
.ui-tabs [aria-orientation="vertical"] {
  flex-direction: column;
  align-items: stretch;
}
.ui-tabs [role="tabpanel"] {
  outline-offset: 3px;
  min-width: 0;
}

.ui-tabs [role="tablist"] {
  max-width: 100%;
  overflow-x: auto;
}
@media (prefers-reduced-motion: no-preference) {
  .ui-tabs [role="tab"] {
    transition:
      background 0.15s,
      color 0.15s,
      box-shadow 0.15s;
  }
  .ui-tabs [role="tabpanel"]:not([hidden]) {
    animation: ui-tabs-enter 0.16s ease-out;
  }
  @keyframes ui-tabs-enter {
    from {
      opacity: 0;
      transform: translateY(3px);
    }
  }
}
`
export function Tabs({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setupTabs(root.current!), [])
  return (
    <>
      <style href="native-tabs" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-tabs ${className}`}
        data-slot="tabs"
        ref={root}
      />
    </>
  )
}
