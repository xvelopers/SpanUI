import { connect } from "../core/popover.ts"

export function mount(root: HTMLElement) {
  const button = root.querySelector("button")!
  const panel = root.querySelector<HTMLElement>("[popover]")!
  button.popoverTargetElement = panel
  return connect(button, panel)
}
