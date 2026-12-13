import { numberControl } from "../core/number-field.ts"

export function mount(root) {
  const label = root.querySelector("label")
  const [input, proxy] = root.querySelectorAll("input")
  const [minus, plus] = root.querySelectorAll("button")
  input.id ||= "quantity-" + Math.random().toString(36).slice(2)
  label.htmlFor = input.id
  const options = {
    min: Number(input.ariaValueMin),
    max: Number(input.ariaValueMax),
  }
  let field
  function render(value) {
    field = numberControl(options, value, render)
    input.value = field.text
    input.ariaValueNow = String(field.value)
    input.ariaValueText = field.text
    proxy.value = String(field.value)
    minus.disabled = field.blocked(-1)
    plus.disabled = field.blocked(1)
  }
  input.addEventListener("keydown", (event) => field.key(event, input))
  input.addEventListener("blur", () => field.commit(input))
  minus.addEventListener("click", () => field.move(-1))
  plus.addEventListener("click", () => field.move(1))
  input.form?.addEventListener("reset", () =>
    queueMicrotask(() => render(Number(input.value)))
  )
  render(Number(input.value))
}
