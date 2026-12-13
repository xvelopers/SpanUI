"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-resizable {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: minmax(0, var(--split, 50%)) 1px minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: var(--radius, 0.625rem);
  font-size: 0.875rem;
}
.ui-resizable[data-direction="vertical"] {
  grid-template-columns: 1fr;
  grid-template-rows: minmax(0, var(--split, 50%)) 1px minmax(0, 1fr);
}
.ui-resizable > [role="separator"] {
  position: relative;
  display: grid;
  place-items: center;
  cursor: col-resize;
  touch-action: none;
  background: var(--border, light-dark(#e5e5e5, #ffffff1a));
  z-index: 1;
}
.ui-resizable > [role="separator"]:before {
  position: absolute;
  content: "";
  inset: -6px;
}
.ui-resizable > [role="separator"]:after {
  content: "⋮";
  font-size: 12px;
  line-height: 16px;
  text-align: center;
  position: absolute;
  border-radius: 4px;
  width: 10px;
  height: 16px;
  background: var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.ui-resizable[data-direction="vertical"] > [role="separator"] {
  cursor: row-resize;
}
.ui-resizable[data-direction="vertical"] > [role="separator"]:after {
  transform: rotate(90deg);
}
.ui-resizable > [role="separator"]:focus-visible {
  outline: 2px solid var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
`
function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const handle = root.querySelector<HTMLElement>("[role=separator]")!
  const vertical = root.dataset.direction === "vertical"
  const min = Number(root.dataset.min ?? 10),
    max = Number(root.dataset.max ?? 90)
  let value = 50
  function set(percent: number) {
    value = Math.max(min, Math.min(max, Math.round(percent)))
    root.style.setProperty("--split", value + "%")
    handle.setAttribute("aria-valuenow", String(value))
  }
  handle.tabIndex = 0
  handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical")
  handle.setAttribute("aria-valuemin", String(min))
  handle.setAttribute("aria-valuemax", String(max))
  set(Number(root.dataset.initial ?? 50))
  handle.addEventListener(
    "pointerdown",
    (e) => handle.setPointerCapture(e.pointerId),
    { signal }
  )
  handle.addEventListener(
    "pointermove",
    (e) => {
      if (!handle.hasPointerCapture(e.pointerId)) return
      const box = root.getBoundingClientRect()
      const fraction = vertical
        ? (e.clientY - box.top) / box.height
        : (e.clientX - box.left) / box.width
      set(
        (!vertical && root.matches(":dir(rtl)") ? 1 - fraction : fraction) * 100
      )
    },
    { signal }
  )
  handle.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Home") set(min)
      else if (event.key === "End") set(max)
      else if (event.key.startsWith("Arrow"))
        set(value + (/Left|Up/.test(event.key) ? -5 : 5))
      else return
      event.preventDefault()
    },
    { signal }
  )
  return () => controller.abort()
}
export function Resizable({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-resizable" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-resizable ${className}`}
        data-slot="resizable"
        ref={root}
      />
    </>
  )
}
