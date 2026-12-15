import { tagControl } from "../core/tags-input.ts"

export function mount(root: HTMLElement) {
  const input = root.querySelector("input")!
  const initial: string[] = root.dataset.tags
    ? JSON.parse(root.dataset.tags)
    : ["Design", "Engineering"]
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
      (next) => {
        render(next)
        root.dispatchEvent(
          new CustomEvent("tags-change", { bubbles: true, detail: next })
        )
      }
    )
  }
  function render(next: string[]) {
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
      hidden.name = root.dataset.name || "tags"
      hidden.value = value
      tag.append(value, remove, hidden)
      input.before(tag)
    })
  }
  root.addEventListener("spanui-sync", () =>
    render(JSON.parse(root.dataset.tags || "[]"))
  )
  input.addEventListener("keydown", (event) => controls().key(event))
  input.addEventListener("paste", (event) => controls().paste(event))
  const reset = () => queueMicrotask(() => render(initial))
  const form = input.form
  form?.addEventListener("reset", reset)
  render(values)
  return () => form?.removeEventListener("reset", reset)
}
