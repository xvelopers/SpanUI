"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-toast [popover] {
  position: fixed;
  inset: auto 1rem 1rem auto;
  margin: 0;
  box-sizing: border-box;
  background: var(--card, light-dark(white, #171717));
  color: var(--foreground, light-dark(#000, #fafafa));
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  padding: 16px;
  width: min(24rem, 100% - 2rem);
  border-radius: calc(var(--radius, 0.625rem) * 1.2);
  box-shadow: 0 4px 12px #0002;
  font: inherit;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-toast [popover]:popover-open {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.ui-toast p {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  margin: 2px 0 0;
}
.ui-toast [popover] button {
  height: 1.5rem;
  background: var(--primary, light-dark(black, #e5e5e5));
  color: var(--primary-foreground, light-dark(#fafafa, #171717));
  font-size: 0.75rem;
}

@media (prefers-reduced-motion: no-preference) {
  .ui-toast [popover] {
    opacity: 0;
    transform: translateY(14px) scale(0.98);
    transform-origin: center bottom;
    transition:
      opacity 180ms ease-out,
      transform 230ms cubic-bezier(0.16, 1, 0.3, 1),
      display 230ms allow-discrete,
      overlay 230ms allow-discrete;
  }

  .ui-toast [popover]:not(:popover-open) {
    pointer-events: none;
  }
  .ui-toast [popover]:popover-open {
    opacity: 1;
    transform: none;
  }
  @starting-style {
    .ui-toast [popover]:popover-open {
      opacity: 0;
      transform: translateY(14px) scale(0.98);
    }
  }
}
`
function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const toast = root.querySelector<HTMLElement>("[popover]")!
  const duration = Number(root.dataset.duration ?? 4000)
  let timer = 0
  function pause() {
    clearTimeout(timer)
  }
  function schedule() {
    pause()
    if (duration > 0)
      timer = window.setTimeout(() => toast.hidePopover(), duration)
  }
  root.querySelector("[data-trigger]")?.addEventListener(
    "click",
    () => {
      toast.showPopover()
      schedule()
    },
    { signal }
  )
  toast.querySelector("[data-dismiss]")?.addEventListener(
    "click",
    () => {
      pause()
      toast.hidePopover()
    },
    { signal }
  )
  toast.addEventListener("pointerenter", pause, { signal })
  toast.addEventListener("pointerleave", schedule, { signal })
  toast.addEventListener("focusin", pause, { signal })
  toast.addEventListener("focusout", schedule, { signal })
  signal.addEventListener("abort", pause)
  return () => controller.abort()
}
export function Toast({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-toast" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-toast ${className}`}
        data-slot="toast"
        ref={root}
      />
    </>
  )
}
