import { setupListbox } from "./listbox"

export function setupCombobox(root: HTMLDivElement) {
  const { list, field, signal, dispose } = setupListbox(root, (item, input) => {
    for (const option of list.querySelectorAll("[role=option]"))
      option.setAttribute("aria-selected", String(option === item))
    const value = item.dataset.value ?? item.textContent?.trim() ?? ""
    input.value = item.dataset.label ?? value
    input.dispatchEvent(new Event("change", { bubbles: true }))
    input.focus({ preventScroll: true })
    root.dispatchEvent(
      new CustomEvent("item-select", { bubbles: true, detail: value })
    )
  })
  field.addEventListener(
    "input",
    () => {
      list
        .querySelector('[aria-selected="true"]')
        ?.setAttribute("aria-selected", "false")
    },
    { signal }
  )
  return dispose
}
