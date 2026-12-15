import { setup } from "../core/message-scroller.ts"

export function mount(root: HTMLElement) {
  const log = root.querySelector<HTMLDivElement>('[role="log"]')!
  const input = root.querySelector("input")!
  const dispose = setup(log)
  root.querySelector("form")!.addEventListener("submit", (event) => {
    event.preventDefault()
    if (!input.value.trim()) return
    const bubble = document.createElement("div")
    bubble.className = "ui-bubble"
    bubble.dataset.align = "end"
    const message = document.createElement("div")
    message.textContent = input.value.trim()
    bubble.append(message)
    log.append(bubble)
    input.value = ""
    input.focus()
  })
  return dispose
}
