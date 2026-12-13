"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-questionnaire {
  box-sizing: border-box;
  width: 100%;
  max-width: 28rem;
  display: grid;
  gap: 14px;
  padding: 16px;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: calc(var(--radius, 0.625rem) * 1.4);
  background: var(--card, light-dark(white, #171717));
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-questionnaire fieldset {
  margin: 0;
  border: 0;
  padding: 0;
  min-width: 0;
}
.ui-questionnaire legend {
  padding: 0;
  font-weight: 500;
  margin-bottom: 8px;
}
.ui-questionnaire label {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: var(--radius, 0.625rem);
  padding: 8px;
  margin-top: 6px;
}
.ui-questionnaire label:has(:checked) {
  background: var(--muted, light-dark(#f5f5f5, #262626));
  border-color: var(--primary, light-dark(black, #e5e5e5));
}
.ui-questionnaire input {
  accent-color: var(--primary, light-dark(black, #e5e5e5));
}
.ui-questionnaire textarea { min-height: 4rem; }
.ui-questionnaire footer {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: end;
}
.ui-questionnaire output {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.8rem;
  margin-inline-end: auto;
}
`
function setup(root: HTMLFormElement) {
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
export function Questionnaire({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"form">) {
  const root = React.useRef<HTMLFormElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-questionnaire" precedence="components">
        {css}
      </style>
      <form
        {...props}
        className={`ui-questionnaire ${className}`}
        data-slot="questionnaire"
        ref={root}
      />
    </>
  )
}
