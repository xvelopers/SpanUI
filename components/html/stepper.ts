import { navigate } from "../core/stepper.ts"

export function mount(root: HTMLElement) {
  const list = root.querySelector("ol")!
  const steps = list.querySelectorAll("button")
  list.addEventListener("keydown", (event) => navigate(event, list))
  steps.forEach((button, current) => {
    button.addEventListener("click", () => {
      steps.forEach((step, index) => {
        step.parentElement!.dataset.done = String(index < current)
        step.querySelector("b")!.textContent =
          index < current ? "✓" : String(index + 1)
        if (index === current) step.setAttribute("aria-current", "step")
        else step.removeAttribute("aria-current")
      })
    })
  })
}
