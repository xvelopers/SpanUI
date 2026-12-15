import { otpPattern, otpValue } from "../core/input-otp.ts"

export function mount(root: HTMLElement) {
  const input = root.querySelector("input")!
  const slots = root.querySelectorAll<HTMLElement>(".ui-input-otp-slot")
  input.pattern = otpPattern(slots.length)
  function render() {
    input.value = otpValue(input.value, slots.length)
    slots.forEach((slot, i) => {
      slot.textContent = input.value[i] ?? ""
      slot.dataset.active = String(
        Math.min(input.value.length, slots.length - 1) === i
      )
    })
  }
  input.addEventListener("input", render, { capture: true })
  input.addEventListener("spanui-sync", render)
  input.addEventListener("click", () =>
    input.setSelectionRange(input.value.length, input.value.length)
  )
  const reset = () => queueMicrotask(render)
  const form = input.form
  form?.addEventListener("reset", reset)
  render()
  return () => form?.removeEventListener("reset", reset)
}
