export type Side = "top" | "bottom" | "left" | "right"
export function drag(
  event: Pick<
    PointerEvent,
    "currentTarget" | "pointerId" | "clientX" | "clientY"
  >
) {
  const handle = event.currentTarget as HTMLElement
  const dialog = handle.closest("dialog")!
  handle.setPointerCapture(event.pointerId)
  const side = dialog.dataset.side
  const horizontal = side === "left" || side === "right"
  const sign = side === "left" || side === "top" ? -1 : 1
  let distance = 0
  handle.onpointermove = (e) => {
    distance = Math.max(
      0,
      sign *
        (horizontal ? e.clientX - event.clientX : e.clientY - event.clientY)
    )
    dialog.style.translate = horizontal
      ? sign * distance + "px 0"
      : "0 " + sign * distance + "px"
  }
  handle.onlostpointercapture = () => {
    handle.onpointermove = null
    dialog.style.translate = ""
    if (distance > 60) dialog.close("cancel")
  }
}
