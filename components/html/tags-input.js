import { tagControl } from "../core/tags-input.ts"

export function mount(root) {
  const input = root.querySelector("input")
  const initial = ["Design", "Engineering"]
  let values = initial
  function controls() {
    return tagControl(
      {},
      values,
      input.value,
      -1,
      (query) => {
        input.value = query
      },
      () => {},
      render
    )
  }
  function render(next) {
    values = next
    root.querySelectorAll("span").forEach((tag) => tag.remove())
    values.forEach((value, index) => {
      const tag = document.createElement("span")
      const remove = document.createElement("button")
      remove.textContent = "×"
      remove.type = "button"
      remove.ariaLabel = "Remove " + value
      remove.addEventListener("click", () => {
        controls().remove(index)
        input.focus()
      })
      const hidden = document.createElement("input")
      hidden.type = "hidden"
      hidden.name = "tags"
      hidden.value = value
      tag.append(value, remove, hidden)
      input.before(tag)
    })
  }
  input.addEventListener("keydown", (event) => controls().key(event))
  input.addEventListener("paste", (event) => controls().paste(event))
  input.form?.addEventListener("reset", () =>
    queueMicrotask(() => render(initial))
  )
  render(values)
}
