import { connect } from "../core/context-menu.ts"

export function mount(root) {
  const button = root.querySelector("button")
  const menu = root.querySelector('[role="menu"]')
  const original = button.textContent
  const disconnect = connect(button, menu)
  button.addEventListener("click", (event) => {
    if (event.pointerType === "touch" && event.detail) button.click()
  })
  menu.addEventListener("click", (event) => {
    const item = event.target.closest('[role="menuitem"]')
    if (item)
      button.textContent =
        item === menu.lastElementChild
          ? original
          : item.textContent.trim() + " · Right-click"
  })
  return disconnect
}
