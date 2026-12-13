export function setup(root: HTMLDivElement) {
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
