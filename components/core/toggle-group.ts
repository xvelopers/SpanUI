export function setup(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const buttons = () =>
    Array.from(
      root.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")
    )
  buttons().forEach((button) => {
    if (!button.hasAttribute("aria-pressed"))
      button.setAttribute("aria-pressed", "false")
  })
  root.addEventListener(
    "click",
    (event) => {
      const target = (event.target as Element).closest("button")
      if (!target || target.disabled || event.defaultPrevented) return
      const pressed = target.getAttribute("aria-pressed") === "true"
      if (root.dataset.multiple !== "true")
        buttons().forEach((button) =>
          button.setAttribute("aria-pressed", "false")
        )
      target.setAttribute("aria-pressed", String(!pressed))
      root.dispatchEvent(new Event("change", { bubbles: true }))
    },
    { signal }
  )
  root.addEventListener(
    "keydown",
    (event) => {
      const list = buttons()
      const i = list.indexOf(event.target as HTMLButtonElement)
      if (i < 0 || !event.key.startsWith("Arrow")) return
      event.preventDefault()
      list[
        (i + list.length + (/Right|Down/.test(event.key) ? 1 : -1)) %
          list.length
      ]?.focus()
    },
    { signal }
  )
  return () => controller.abort()
}
