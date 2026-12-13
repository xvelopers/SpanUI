"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-menubar {
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
  box-sizing: border-box;
  max-width: 100%;
  padding: 3px;
  border-radius: var(--radius, 0.625rem);
  font-size: 0.875rem;
  line-height: 1.25rem;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-menubar summary,
.ui-menubar a,
.ui-menubar button {
  display: flex;
  align-items: center;
  gap: 6px;
  list-style: none;
  padding: 2px 6px;
  cursor: pointer;
  background: transparent;
  color: inherit;
  border: 0;
  text-decoration: none;
  font: inherit;
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  white-space: nowrap;
}
.ui-menubar summary {
  font-weight: 500;
}
.ui-menubar summary::-webkit-details-marker {
  display: none;
}

.ui-menubar :is(summary, a, button):hover,
.ui-menubar details[open] summary,
.ui-menubar :is(a, button):focus-visible {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-menubar details > div {
  position: absolute;
  inset: auto auto auto auto;
  z-index: 10;
  margin-top: 6px;
  background: var(--card, light-dark(white, #171717));
  border-radius: var(--radius, 0.625rem);
  min-width: 9rem;
  padding: 4px;
  box-shadow:
    0 0 0 1px #8883,
    0 4px 10px -2px #0002;
}
.ui-menubar details > div > * {
  box-sizing: border-box;
  width: 100%;
}

.ui-menubar details:last-of-type > div {
  inset-inline-end: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .ui-menubar details[open] > div {
    animation: ui-menubar-open 0.15s ease-out;
  }
  @keyframes ui-menubar-open {
    from {
      opacity: 0;
      transform: translateY(-3px);
    }
  }
}
`
function setup(root: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  const sections = Array.from(root.querySelectorAll("details"))
  function close() {
    sections.forEach((section) => (section.open = false))
  }
  sections.forEach((section, i) => {
    const trigger = section.querySelector("summary")!
    const items = Array.from(
      section.querySelectorAll<HTMLElement>("button:not(:disabled),a[href]")
    )
    section.addEventListener(
      "toggle",
      () => {
        if (section.open)
          sections.forEach((other) => {
            if (other !== section) other.open = false
          })
      },
      { signal }
    )
    trigger.addEventListener(
      "pointerenter",
      (e) => {
        if (e.pointerType === "mouse" && sections.some((item) => item.open))
          section.open = true
      },
      { signal }
    )
    section.addEventListener(
      "keydown",
      (event) => {
        const key = event.key
        if (key === "Escape") {
          close()
          trigger.focus()
        } else if (key === "ArrowRight" || key === "ArrowLeft") {
          const next =
            sections[
              (i + sections.length + (key === "ArrowLeft" ? -1 : 1)) %
                sections.length
            ]
          next.open = section.open
          next.querySelector("summary")?.focus()
        } else if (key === "ArrowUp" || key === "ArrowDown") {
          section.open = true
          const index = items.indexOf(document.activeElement as HTMLElement)
          const next =
            index < 0
              ? key === "ArrowUp"
                ? items.length - 1
                : 0
              : (index + items.length + (key === "ArrowUp" ? -1 : 1)) %
                items.length
          items[next]?.focus()
        } else return
        event.preventDefault()
      },
      { signal }
    )
  })
  document.addEventListener(
    "click",
    (event) => {
      const target = event.target as Element
      if (!root.contains(target) || target.closest("a,button")) close()
    },
    { signal }
  )
  document.addEventListener(
    "focusin",
    (event) => {
      if (!root.contains(event.target as Node)) close()
    },
    { signal }
  )
  return () => controller.abort()
}
export function Menubar({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"nav">) {
  const root = React.useRef<HTMLElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-menubar" precedence="components">
        {css}
      </style>
      <nav
        {...props}
        className={`ui-menubar ${className}`}
        data-slot="menubar"
        ref={root}
      />
    </>
  )
}
