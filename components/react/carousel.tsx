"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-carousel {
  display: grid;
  grid-template-columns: 2rem minmax(0, 1fr) 2rem;
  align-items: center;
  gap: 12px;
  max-width: 100%;
}
.ui-carousel [data-track] {
  display: flex;
  scroll-snap-type: x mandatory;
  overflow-x: auto;
  gap: 16px;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}
.ui-carousel [data-track] > * {
  flex: 0 0 var(--slide-width, 100%);
  box-sizing: border-box;
  scroll-snap-align: start;
}
.ui-carousel > button {
  padding: 0;
  border-color: var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: 50%;
  font-size: 1.25rem;
}
`
function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const track = root.querySelector<HTMLElement>("[data-track]")!
  const prev = root.querySelector<HTMLButtonElement>("[data-prev]")
  const next = root.querySelector<HTMLButtonElement>("[data-next]")
  function sync() {
    const offset = Math.abs(track.scrollLeft)
    if (prev) prev.disabled = offset < 1
    if (next)
      next.disabled = offset + track.clientWidth >= track.scrollWidth - 1
  }
  function move(step: number) {
    const width =
      (track.firstElementChild?.getBoundingClientRect().width ??
        track.clientWidth) + parseFloat(getComputedStyle(track).columnGap)
    track.scrollBy({
      left: width * step * (track.matches(":dir(rtl)") ? -1 : 1),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    })
  }
  prev?.addEventListener("click", () => move(-1), { signal })
  next?.addEventListener("click", () => move(1), { signal })
  root.tabIndex = 0
  root.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault()
        move(e.key === "ArrowLeft" ? -1 : 1)
      }
    },
    { signal }
  )
  track.addEventListener("scroll", sync, { signal })
  const observer = new ResizeObserver(sync)
  observer.observe(track)
  signal.addEventListener("abort", () => observer.disconnect())
  sync()
  return () => controller.abort()
}
export function Carousel({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-carousel" precedence="components">
        {css}
      </style>
      <div
        role="region"
        aria-roledescription="carousel"
        {...props}
        className={`ui-carousel ${className}`}
        data-slot="carousel"
        ref={root}
      />
    </>
  )
}
