export function setup(root: HTMLDivElement) {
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
