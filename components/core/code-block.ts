export function setup(root: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  const button = root.querySelector<HTMLButtonElement>("[data-copy]")
  const label = button ? Array.from(button.childNodes) : []
  let timer = 0
  button?.addEventListener(
    "click",
    async () => {
      const code = root.querySelector("code")
      if (!code) return
      try {
        await navigator.clipboard.writeText(
          code.children.length &&
            Array.from(code.children).every((el) => el.tagName === "SPAN")
            ? Array.from(code.children, (el) => el.textContent).join("\n")
            : code.innerText
        )
        button.textContent = "Copied"
      } catch {
        button.textContent = "Copy failed"
      }
      clearTimeout(timer)
      timer = window.setTimeout(() => button.replaceChildren(...label), 1800)
    },
    { signal }
  )
  signal.addEventListener("abort", () => clearTimeout(timer))
  return () => controller.abort()
}
