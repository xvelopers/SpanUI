import { mount as mountDialog } from "./dialog.js"
import { drag } from "../core/drawer.ts"

export function mount(root) {
  mountDialog(root)
  root.querySelector(".handle").addEventListener("pointerdown", drag)
}
