import { sliderFill } from "../core/slider.ts"

export function mount(root: HTMLInputElement) {
  function render() {
    root.style.setProperty(
      "--fill",
      sliderFill(root.valueAsNumber, Number(root.min), Number(root.max))
    )
  }
  root.addEventListener("spanui-sync", render)
  root.addEventListener("input", render)
  const reset = () => queueMicrotask(render)
  const form = root.form
  form?.addEventListener("reset", reset)
  render()
  return () => form?.removeEventListener("reset", reset)
}
