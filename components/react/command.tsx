"use client"

import * as React from "react"

import { setupCommand } from "../core/command"

const css = /* CSS */ `
.ui-command {
  position: relative;
  box-sizing: border-box;
  max-width: 100%;
  width: 24rem;
  font-size: 0.875rem;
  line-height: 1.25rem;
  border-radius: var(--radius, 0.625rem);
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  overflow: hidden;
}
.ui-command input {
  box-sizing: border-box;
  background: transparent;
  color: inherit;
  width: 100%;
  font: inherit;
  height: 31px;
  padding: 4px 10px;
  border: none;
  outline-offset: -2px;
  border-radius: var(--radius, 0.625rem);
}
.ui-command input::placeholder {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-command [role="listbox"] {
  box-sizing: border-box;
  position: relative;
  max-height: 18rem;
  padding: 4px;
  overflow: auto;
  background: var(--card, light-dark(white, #171717));
  color: var(--foreground, light-dark(#000, #fafafa));
}
.ui-command [role="option"] {
  position: relative;
  cursor: default;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  padding: 6px 8px;
  outline: none;
}
.ui-command [data-active="true"] {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-command [aria-selected="true"]::after {
  content: "✓";
  position: absolute;
  inset-inline-end: 8px;
}
.ui-command [aria-disabled="true"] {
  opacity: 0.5;
}
.ui-command [data-empty] {
  text-align: center;
  padding: 1rem;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-command kbd {
  float: right;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.75rem;
}

.ui-command label {
  display: flex;
  align-items: center;
  margin: 8px 8px 0;
  padding-inline-start: 8px;
  background: color-mix(
    in srgb,
    var(--muted, light-dark(#f5f5f5, #262626)) 70%,
    transparent
  );
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: 10px;
}
.ui-command label svg {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  opacity: 0.6;
}
.ui-command label input {
  padding-inline: 6px;
}
.ui-command [role="group"] {
  padding: 4px;
}
.ui-command [role="group"]:not(:has([role="option"]:not([hidden]))) {
  display: none;
}
.ui-command [role="group"] + [role="group"] {
  border-top: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  margin-top: 4px;
}
.ui-command [role="group"]::before {
  content: attr(aria-label);
  display: block;
  padding: 4px 8px;
  font-size: 12px;
  line-height: 16px;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-command [role="option"]:not([hidden]) {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ui-command kbd {
  margin-inline-start: auto;
  letter-spacing: 1px;
}
.ui-command [aria-selected="true"] kbd {
  visibility: hidden;
}
`
export function Command({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setupCommand(root.current!), [])
  return (
    <>
      <style href="native-command" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-command ${className}`}
        data-slot="command"
        ref={root}
      />
    </>
  )
}
