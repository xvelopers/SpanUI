import { connect } from "../core/hover.ts"

export function mount(root: HTMLElement) {
  const button = root.querySelector("button")!
  const card = root.querySelector<HTMLElement>("[popover]")!
  card.id = "card-" + Math.random().toString(36).slice(2)
  button.setAttribute("aria-controls", card.id)
  return connect(button, card, "bottom", 4)
}
