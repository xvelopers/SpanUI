import { sliderFill } from "../core/slider.ts"

export function mount(root) {
  function render() {
    root.style.setProperty(
      "--fill",
      sliderFill(root.valueAsNumber, Number(root.min), Number(root.max))
    )
  }
  root.addEventListener("input", render)
  root.form?.addEventListener("reset", () => queueMicrotask(render))
  render()
}
