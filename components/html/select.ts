import { openMenu, onKey } from "../core/select.ts"

export function mount(root: HTMLElement) {
  const trigger = root.querySelector("button")!
  const native = root.querySelector("select")!
  const menu = root.querySelector<HTMLElement>('[role="listbox"]')!
  menu.id ||= "fruit-" + Math.random().toString(36).slice(2)
  trigger.setAttribute("aria-controls", menu.id)
  trigger.popoverTargetElement = menu
  trigger.addEventListener("click", (event) => {
    event.preventDefault()
    openMenu(trigger, menu)
  })
  trigger.addEventListener("keydown", (event) => onKey(event, trigger, menu))

  function options() {
    menu.replaceChildren()
    let previousGroup
    for (const option of native.options) {
      if (!option.value) continue
      const group = option.dataset.group
      if (group && group !== previousGroup) {
        const heading = document.createElement("small")
        heading.textContent = group
        menu.append(heading)
      }
      previousGroup = group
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
    render()
  }
  function render() {
    trigger.querySelector("span")!.textContent =
      native.selectedOptions[0]?.label ?? ""
    if (native.validity.valid) trigger.removeAttribute("aria-invalid")
    trigger.toggleAttribute("data-placeholder", !native.value)
    for (const row of menu.querySelectorAll<HTMLElement>('[role="option"]'))
      row.ariaSelected = String(row.dataset.value === native.value)
  }
  const observer = new MutationObserver(options)
  observer.observe(native, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["label", "disabled", "value", "data-group"],
  })
  native.addEventListener("change", render)
  native.addEventListener("spanui-sync", render)
  native.addEventListener("invalid", (event) => {
    event.preventDefault()
    trigger.focus()
    trigger.setAttribute("aria-invalid", "true")
  })
  const reset = () => queueMicrotask(render)
  const form = native.form
  form?.addEventListener("reset", reset)
  options()
  return () => {
    observer.disconnect()
    form?.removeEventListener("reset", reset)
  }
}
