export function setup(root: HTMLElement) {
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
