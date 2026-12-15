import { mount as mountNotifications, toast } from "../core/sonner.ts"

function icon(name: string) {
  const ns = "http://www.w3.org/2000/svg"
  const svg = document.createElementNS(ns, "svg")
  const path = document.createElementNS(ns, "path")
  svg.setAttribute("viewBox", "0 0 24 24")
  svg.setAttribute("aria-hidden", "true")
  path.setAttribute(
    "d",
    name === "dismiss" ? "M6 6L18 18M6 18L18 6" : "M4 12L9 17L20 6"
  )
  svg.append(path)
  return svg
}

export function mount(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>("[data-default-position]")!
  const disconnect = mountNotifications(host, 3, icon)
  root
    .querySelector<HTMLElement>("[data-trigger]")!
    .addEventListener("click", () => {
      toast(root.dataset.title ?? "Event created", {
        type: "success",
        description:
          root.dataset.description ?? "Design review · Friday at 10 AM",
        action: { label: "Undo", onClick: () => toast("Event removed") },
      })
    })
  return disconnect
}
