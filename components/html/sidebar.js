import { setup } from "../core/sidebar.ts"

export function mount(root) {
  const disconnect = setup(root)
  root.addEventListener("click", (event) => {
    const link = event.target.closest("a")
    if (!link) return
    root.querySelector("[aria-current]")?.removeAttribute("aria-current")
    link.setAttribute("aria-current", "page")
  })
  return disconnect
}
