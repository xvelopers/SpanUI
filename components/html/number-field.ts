import { numberControl } from "../core/number-field.ts"

export function mount(root: HTMLElement) {
  const label = root.querySelector("label")!
  const [input, proxy] = root.querySelectorAll("input")
  const [minus, plus] = root.querySelectorAll("button")
  input.id ||= "quantity-" + Math.random().toString(36).slice(2)
  label.htmlFor = input.id
  function options() {
    return {
      label: label.textContent ?? "",
      min: Number(input.ariaValueMin),
      max: Number(input.ariaValueMax),
      step: Number(input.dataset.step || 1),
    }
  }
  let field: ReturnType<typeof numberControl>
  function render(value: number) {
    field = numberControl(options(), value, (next) => {
      render(next)
      proxy.dispatchEvent(new Event("change", { bubbles: true }))
    })
    input.value = field.text
    input.ariaValueNow = String(field.value)
    input.ariaValueText = field.text
    proxy.value = String(field.value)
    minus.disabled = field.blocked(-1)
    plus.disabled = field.blocked(1)
  }
  proxy.addEventListener("spanui-sync", () => render(Number(proxy.value)))
  input.addEventListener("keydown", (event) => field.key(event, input))
  input.addEventListener("blur", () => field.commit(input))
  minus.addEventListener("click", () => field.move(-1))
  plus.addEventListener("click", () => field.move(1))
  const reset = () => queueMicrotask(() => render(Number(input.value)))
  const form = input.form
  form?.addEventListener("reset", reset)
  // The form input already holds the initial value supplied by the parent.
  render(Number(proxy.value))
  return () => form?.removeEventListener("reset", reset)
}
