export function setup(root: HTMLElement, mode = root.dataset.collapsible) {
  if (root.hasAttribute("data-shell-nav")) return
  const internal = root.querySelector<HTMLButtonElement>(
    ":scope > [data-trigger], :scope > header [data-trigger]"
  )
  const external =
    root.id &&
    Array.from(
      root.parentElement?.querySelectorAll<HTMLButtonElement>(
        "button[data-sidebar-trigger]"
      ) ?? []
    ).find((button) => button.getAttribute("aria-controls") === root.id)
  const trigger = external || internal
  const fixed = mode === "none"
  if (fixed) root.dataset.collapsed = "false"
  if (!trigger) return
  const controller = new AbortController()
  const { signal } = controller
  function update(collapsed: boolean) {
    root.dataset.collapsed = String(collapsed)
    trigger?.setAttribute("aria-expanded", String(!collapsed))
    if (
      collapsed &&
      root.dataset.collapsible === "offcanvas" &&
      root.contains(document.activeElement)
    )
      trigger?.focus()
  }
  update(root.dataset.collapsed === "true")
  if (external) external.hidden = fixed
  if (fixed) return
  trigger.addEventListener(
    "click",
    () => update(root.dataset.collapsed !== "true"),
    { signal }
  )
  function shortcut(event: KeyboardEvent) {
    if (
      !event.defaultPrevented &&
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "b"
    ) {
      event.preventDefault()
      trigger?.click()
    }
  }
  root.addEventListener("keydown", shortcut, { signal })
  if (external) external.addEventListener("keydown", shortcut, { signal })
  return () => controller.abort()
}
