import { connect } from "../core/dropdown-menu.ts"

export function mount(root: HTMLElement) {
  const button = root.querySelector("button")!
  const menu = root.querySelector<HTMLElement>('[role="menu"]')!
  button.popoverTargetElement = menu
  // On narrow screens the submenu would cover its own trigger before a click.
  for (const trigger of menu.querySelectorAll<HTMLElement>(
    '[aria-haspopup="menu"]'
  )) {
    trigger.addEventListener("pointermove", (event) => {
      const { left, right } = trigger.getBoundingClientRect()
      if (Math.max(left, innerWidth - right) < menu.offsetWidth + 8) {
        event.stopImmediatePropagation()
      }
    })
  }
  const disconnect = connect(button, menu)
  menu.addEventListener("click", (event) => {
    const item = (event.target as HTMLElement).closest('[role^="menuitem"]')
    if (!item || item.hasAttribute("aria-haspopup")) return
    if (item.role === "menuitemcheckbox") {
      item.ariaChecked = String(item.ariaChecked !== "true")
      return
    }
    if (item.role === "menuitemradio") {
      const group = item.closest('[role="group"]')
      for (const option of group!.querySelectorAll<HTMLElement>(
        '[role="menuitemradio"]'
      )) {
        option.ariaChecked = String(option === item)
      }
    }
    button.textContent = item.firstChild!.textContent!.trim()
  })
  menu.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    for (const item of menu.querySelectorAll<HTMLElement>(
      "[aria-keyshortcuts]"
    )) {
      if (item.ariaKeyShortcuts === event.key.toUpperCase()) item.click()
    }
  })
  return disconnect
}
