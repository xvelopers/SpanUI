export function place(
  button: HTMLElement,
  popup: HTMLElement,
  point?: { x: number; y: number },
  defaultSide: "top" | "bottom" = "bottom",
  offset = 4
) {
  const rect = button.getBoundingClientRect()
  const width = popup.offsetWidth
  const height = popup.offsetHeight
  const host = button.closest<HTMLElement>("[data-placement],[data-align]")
  const preferred = host?.dataset.placement
  const align = host?.dataset.align
  let side = preferred ?? defaultSide
  const x0 = point && !preferred ? point.x : rect.left
  const x1 = point && !preferred ? point.x : rect.right
  const y0 = point && !preferred ? point.y : rect.top
  const y1 = point && !preferred ? point.y : rect.bottom
  const gap = point && !preferred ? 0 : offset
  const avail = {
    top: y0,
    bottom: innerHeight - y1,
    left: x0,
    right: innerWidth - x1,
  }
  if (
    side === "top" &&
    avail.top < height + gap + 6 &&
    avail.bottom > avail.top
  )
    side = "bottom"
  else if (
    side === "bottom" &&
    avail.bottom < height + gap + 6 &&
    avail.top > avail.bottom
  )
    side = "top"
  else if (
    side === "left" &&
    avail.left < width + gap + 6 &&
    avail.right > avail.left
  )
    side = "right"
  else if (
    side === "right" &&
    avail.right < width + gap + 6 &&
    avail.left > avail.right
  )
    side = "left"
  let x =
    point && !preferred
      ? x0 + width > innerWidth - 6
        ? x0 - width
        : x0
      : align === "start"
        ? x0
        : align === "end"
          ? x1 - width
          : (x0 + x1 - width) / 2
  let y = side === "top" ? y0 - height - gap : y1 + gap
  if (side === "left" || side === "right") {
    x = side === "left" ? x0 - width - gap : x1 + gap
    y = (y0 + y1 - height) / 2
  }
  popup.dataset.side = side
  popup.style.left = Math.max(6, Math.min(innerWidth - width - 6, x)) + "px"
  popup.style.top = Math.max(6, Math.min(innerHeight - height - 6, y)) + "px"
}
