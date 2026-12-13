export function setup(root: HTMLDivElement) {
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
