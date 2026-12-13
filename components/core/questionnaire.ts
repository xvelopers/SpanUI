export function setup(root: HTMLFormElement) {
  const controller = new AbortController()
  const { signal } = controller
  const steps = Array.from(root.querySelectorAll("fieldset"))
  const next = root.querySelector<HTMLButtonElement>("[data-next]")!
  const prev = root.querySelector<HTMLButtonElement>("[data-prev]")!
  const status = root.querySelector("output")
  let index = 0
  root.noValidate = true
  function render() {
    steps.forEach((step, i) => (step.hidden = i !== index))
    prev.disabled = index === 0
    next.textContent =
      index === steps.length
        ? "Start over"
        : index === steps.length - 1
          ? "Submit"
          : "Next"
    if (status)
      status.value =
        index === steps.length ? "Completed" : index + 1 + " of " + steps.length
  }
  prev.addEventListener(
    "click",
    () => {
      if (index > 0) index--
      render()
    },
    { signal }
  )
  root.addEventListener(
    "submit",
    (event) => {
      event.preventDefault()
      if (index === steps.length) {
        root.reset()
        index = 0
        render()
        return
      }
      const invalid = steps[index].querySelector<HTMLInputElement>(":invalid")
      if (invalid) {
        invalid.reportValidity()
        return
      }
      index++
      render()
      if (index === steps.length)
        root.dispatchEvent(
          new CustomEvent("complete", {
            bubbles: true,
            detail: new FormData(root),
          })
        )
      else
        steps[index]
          .querySelector<HTMLElement>("input,textarea,select")
          ?.focus()
    },
    { signal }
  )
  render()
  return () => controller.abort()
}
