"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-sidebar {
  display: flex;
  flex-direction: column;
  width: 16rem;
  box-sizing: border-box;
  max-width: 100%;
  min-height: 12rem;
  border-inline-end: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  background: var(--sidebar, light-dark(#fafafa, #171717));
  color: var(--foreground, light-dark(#000, #fafafa));
  padding: 8px;
  gap: 8px;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-sidebar header,
.ui-sidebar footer {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}
.ui-sidebar footer {
  margin-top: auto;
}
.ui-sidebar nav {
  display: grid;
  gap: 4px;
}
.ui-sidebar :is(a, button) {
  display: flex;
  gap: 8px;
  align-items: center;
  box-sizing: border-box;
  min-height: 2rem;
  padding: 6px 8px;
  border: 0;
  border-radius: 8px;
  color: inherit;
  font: inherit;
  text-decoration: none;
  background: transparent;
}
.ui-sidebar :is(a, button):hover,
.ui-sidebar [aria-current="page"] {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-sidebar[data-collapsible="icon"][data-collapsed="true"] {
  width: 3rem;
  flex-shrink: 0;
  padding-inline: 8px;
  border-inline-end-width: 0;
  box-shadow: inset -1px 0 var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-sidebar[data-collapsible="icon"][data-collapsed="true"] span {
  display: none;
}
.ui-sidebar[data-collapsible="offcanvas"][data-collapsed="true"] {
  width: 0;
  min-width: 0;
  flex: none;
  padding-inline: 0;
  margin-inline: 0;
  border: 0;
  visibility: hidden;
}
/* A trigger inside the panel must stay reachable when its contents disappear. */
.ui-sidebar[data-collapsible="offcanvas"][data-collapsed="true"]:has([data-trigger]) {
  position: relative;
  overflow: visible;
}
.ui-sidebar[data-collapsible="offcanvas"][data-collapsed="true"] [data-trigger] {
  visibility: visible;
  position: absolute;
  inset-inline-start: calc(100% + 8px);
  top: 8px;
  z-index: 1;
}
button[data-sidebar-trigger][hidden],
.ui-sidebar[data-collapsible="none"] [data-trigger] {
  display: none;
}
@media (prefers-reduced-motion: no-preference) {
  .ui-sidebar { transition: width 0.18s ease; }
}
`
function setup(root: HTMLElement) {
  if (root.hasAttribute("data-shell-nav")) return
  const internal = root.querySelector<HTMLButtonElement>(
    ":scope > [data-trigger], :scope > header [data-trigger]"
  )
  const external =
    root.id &&
    Array.from(
      root.parentElement?.querySelectorAll<HTMLButtonElement>(
        "button[data-sidebar-trigger]"
      ) ?? []
    ).find((button) => button.getAttribute("aria-controls") === root.id)
  const trigger = external || internal
  const fixed = root.dataset.collapsible === "none"
  if (fixed) root.dataset.collapsed = "false"
  if (!trigger) return
  const controller = new AbortController()
  const { signal } = controller
  function update(collapsed: boolean) {
    root.dataset.collapsed = String(collapsed)
    trigger?.setAttribute("aria-expanded", String(!collapsed))
    if (
      collapsed &&
      root.dataset.collapsible === "offcanvas" &&
      root.contains(document.activeElement)
    )
      trigger?.focus()
  }
  update(root.dataset.collapsed === "true")
  if (external) external.hidden = fixed
  if (fixed) return
  trigger.addEventListener(
    "click",
    () => update(root.dataset.collapsed !== "true"),
    { signal }
  )
  function shortcut(event: KeyboardEvent) {
    if (
      !event.defaultPrevented &&
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "b"
    ) {
      event.preventDefault()
      trigger?.click()
    }
  }
  root.addEventListener("keydown", shortcut, { signal })
  if (external) external.addEventListener("keydown", shortcut, { signal })
  return () => controller.abort()
}
export function Sidebar({
  className = "",
  collapsible = "icon",
  ...props
}: React.ComponentPropsWithoutRef<"aside"> & {
  collapsible?: "icon" | "offcanvas" | "none"
}) {
  const root = React.useRef<HTMLElement>(null)
  React.useEffect(() => setup(root.current!), [collapsible])
  return (
    <>
      <style href="native-sidebar" precedence="components">
        {css}
      </style>
      <aside
        {...props}
        className={`ui-sidebar ${className}`}
        data-slot="sidebar"
        data-collapsible={collapsible}
        ref={root}
      />
    </>
  )
}
