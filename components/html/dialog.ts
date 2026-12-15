import { syncDialog } from "../core/dialog.ts"

export function mount(root: HTMLElement) {
  const button = root.querySelector("button")!
  const panel = root.querySelector("dialog")!
  const form = panel.querySelector("form")
  button.addEventListener("click", () => {
    button.focus({ preventScroll: true })
    syncDialog(panel, true)
  })
  panel.addEventListener("close", () => {
    if (!form) return
    if (panel.returnValue !== "confirm") return form.reset()
    for (const input of form.querySelectorAll("input")) {
      input.defaultValue = input.value
    }
  })
}
