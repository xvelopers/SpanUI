import { connect } from "../core/hover.ts"

export function mount(root: HTMLElement) {
  const button = root.querySelector("button")!
  const tip = root.querySelector<HTMLElement>("[popover]")!
  tip.id = "tip-" + Math.random().toString(36).slice(2)
  button.setAttribute("aria-describedby", tip.id)
  return connect(button, tip, "top", 6)
}
