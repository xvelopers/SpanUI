import { connect } from "../core/popover.ts"

export function mount(root) {
  const button = root.querySelector("button")
  const panel = root.querySelector("[popover]")
  button.popoverTargetElement = panel
  return connect(button, panel)
}
