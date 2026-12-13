import { syncDialog } from "../core/dialog.ts"

export function mount(root) {
  const button = root.querySelector("button")
  const panel = root.querySelector("dialog")
  const description = panel.querySelector("p")
  description.id = "alert-" + Math.random().toString(36).slice(2)
  panel.setAttribute("aria-describedby", description.id)
  button.addEventListener("click", () => syncDialog(panel, true))
  panel.addEventListener("close", () => {
    if (panel.returnValue === "confirm") button.textContent = "Draft discarded"
  })
}
