import { setup } from "../core/sidebar.ts"

export function mount(root: HTMLElement) {
  const disconnect = setup(root)
  root.addEventListener("click", (event) => {
    const link = (event.target as HTMLElement).closest("a")
    if (!link) return
    root
      .querySelector<HTMLElement>("[aria-current]")
      ?.removeAttribute("aria-current")!
    link.setAttribute("aria-current", "page")
  })
  return disconnect
}
