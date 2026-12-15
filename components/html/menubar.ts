import { setup } from "../core/menubar.ts"

export function mount(root: HTMLElement) {
  const disconnect = setup(root)
  for (const section of root.querySelectorAll("details")) {
    const summary = section.querySelector("summary")!
    const label = summary.textContent
    section.addEventListener("click", (event) => {
      const item = (event.target as HTMLElement).closest("button")
      if (!item) return
      const clear = item.ariaChecked === "true"
      for (const option of section.querySelectorAll("button")) {
        option.ariaChecked = String(!clear && option === item)
      }
      summary.textContent = clear ? label : item.textContent
      summary.focus()
    })
  }
  return disconnect
}
