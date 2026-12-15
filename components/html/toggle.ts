export function mount(root: HTMLElement) {
  root.addEventListener("click", () => {
    const pressed = root.getAttribute("aria-pressed") !== "true"
    root.setAttribute("aria-pressed", String(pressed))
    root
      .querySelector("svg")
      ?.setAttribute("fill", pressed ? "currentColor" : "none")
  })
}
