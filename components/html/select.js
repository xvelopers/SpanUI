import { openMenu, onKey } from "../core/select.ts"

export function mount(root) {
  const trigger = root.querySelector("button")
  const native = root.querySelector("select")
  const menu = root.querySelector('[role="listbox"]')
  menu.id ||= "fruit-" + Math.random().toString(36).slice(2)
  trigger.setAttribute("aria-controls", menu.id)
  trigger.popoverTargetElement = menu
  trigger.addEventListener("click", (event) => {
    event.preventDefault()
    openMenu(trigger, menu)
  })
  trigger.addEventListener("keydown", (event) => onKey(event, trigger, menu))

  for (const option of native.options) {
    if (!option.value) continue
    const row = document.createElement("div")
    row.role = "option"
    row.tabIndex = -1
    row.textContent = option.label
    row.dataset.value = option.value
    row.ariaDisabled = String(option.disabled)
    row.addEventListener("pointermove", (e) => {
      if (!option.disabled && e.pointerType === "mouse")
        row.focus({ preventScroll: true })
    })
    row.addEventListener("click", () => {
      if (option.disabled) return
      menu.hidePopover()
      if (native.value === option.value) return
      native.value = option.value
      render()
      native.dispatchEvent(new Event("input", { bubbles: true }))
      native.dispatchEvent(new Event("change", { bubbles: true }))
    })
    menu.append(row)
  }
  function render() {
    trigger.querySelector("span").textContent = native.selectedOptions[0].label
    trigger.toggleAttribute("data-placeholder", !native.value)
    for (const row of menu.children)
      row.ariaSelected = String(row.dataset.value === native.value)
  }
  native.addEventListener("change", render)
  native.form?.addEventListener("reset", () => queueMicrotask(render))
  render()
}
