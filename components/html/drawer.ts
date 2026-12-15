import { mount as mountDialog } from "./dialog.ts"
import { drag } from "../core/drawer.ts"

export function mount(root: HTMLElement) {
  mountDialog(root)
  root
    .querySelector<HTMLElement>(".handle")
    ?.addEventListener("pointerdown", drag)
}
