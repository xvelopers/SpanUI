import { setupMultiSelect } from "../core/multi-select.ts"

export function mount(root) {
  const input = root.querySelector("input")
  const list = root.querySelector('[role="listbox"]')
  const native = root.querySelector("select")
  const clear = root.querySelector("button")
  const status = root.querySelector('[role="status"]')
  const initial = Array.from(native.selectedOptions, (item) => item.value)
  let values = initial
  for (const option of native.options) {
    const row = document.createElement("div")
    row.role = "option"
    row.dataset.value = option.value
    row.dataset.label = option.label
    row.ariaDisabled = String(option.disabled)
    const mark = document.createElement("span")
    mark.dataset.check = ""
    mark.ariaHidden = "true"
    mark.textContent = "✓"
    row.append(option.label, mark)
    list.lastElementChild.before(row)
  }
  function render(next) {
    values = next
    root.querySelectorAll("[data-chip]").forEach((chip) => chip.remove())
    clear.style.display = values.length ? "" : "none"
    status.textContent = values.length + " selected"
    for (const item of list.querySelectorAll('[role="option"]')) {
      const { value, label } = item.dataset
      const selected = values.includes(value)
      item.ariaSelected = String(selected)
      if (!selected) continue
      const chip = document.createElement("span")
      chip.dataset.chip = ""
      const text = document.createElement("span")
      text.textContent = label
      const remove = document.createElement("button")
      remove.type = "button"
      remove.dataset.remove = value
      remove.ariaLabel = "Remove " + label
      remove.textContent = "×"
      chip.append(text, remove)
      input.before(chip)
    }
    return values
  }
  render(initial)
  return setupMultiSelect(root, () => ({
    values,
    change: render,
    sync: render,
    reset: () => render(initial),
  }))
}
