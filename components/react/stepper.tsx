"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-stepper {
  width: min(100%, 472px);
  container-type: inline-size;
  color: var(--foreground, light-dark(#0a0a0a, #fafafa));
}
.ui-stepper ol {
  display: flex;
  padding: 0;
  margin: 0;
  list-style: none;
}
.ui-stepper li {
  flex: 1;
  position: relative;
  min-width: 0;
}
.ui-stepper button {
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 0 3px;
}
.ui-stepper button:disabled {
  cursor: default;
}
.ui-stepper li:not(:last-child)::after {
  content: "";
  position: absolute;
  top: 19px;
  height: 2px;
  inset-inline-start: calc(50% + 20px);
  width: calc(100% - 40px);
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-stepper li[data-done="true"]::after {
  background: var(--primary, light-dark(#171717, #e5e5e5));
}
.ui-stepper b {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  font: 500 14px/1 system-ui;
  width: 32px;
  height: 32px;
  margin: 4px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-stepper :is([aria-current="step"], [data-done="true"] button) b {
  background: var(--primary, light-dark(#171717, #e5e5e5));
  color: var(--primary-foreground, light-dark(white, #171717));
}
.ui-stepper button:focus-visible {
  outline: none;
}
.ui-stepper button:focus-visible b {
  outline: 2px solid var(--ring, #a1a1a1);
  outline-offset: 2px;
}
.ui-stepper button:enabled:hover b {
  box-shadow: 0 0 0 3px
    color-mix(in srgb, var(--ring, #a1a1a1) 24%, transparent);
}
.ui-stepper strong,
.ui-stepper small {
  display: block;
  overflow-wrap: anywhere;
}
.ui-stepper strong {
  font-size: 15px;
  line-height: 22px;
  font-weight: 600;
}
.ui-stepper small {
  font-size: 12px;
  line-height: 16px;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-stepper[data-vertical="true"] {
  max-width: 260px;
}
.ui-stepper[data-vertical="true"] ol {
  flex-direction: column;
  gap: 20px;
}
.ui-stepper[data-vertical="true"] button {
  flex-direction: row;
  text-align: start;
  padding: 0;
}
.ui-stepper[data-vertical="true"] li:not(:last-child)::after {
  top: 40px;
  height: calc(100% - 20px);
  inset-inline-start: 19px;
  width: 2px;
}
@container (max-width:400px) {
  .ui-stepper ol {
    flex-direction: column;
    gap: 20px;
  }
  .ui-stepper button {
    flex-direction: row;
    text-align: start;
    padding: 0;
  }
  .ui-stepper li:not(:last-child)::after {
    top: 40px;
    height: calc(100% - 20px);
    inset-inline-start: 19px;
    width: 2px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .ui-stepper b,
  .ui-stepper li::after {
    transition:
      background 0.2s,
      color 0.2s,
      box-shadow 0.2s;
  }
}
`

type Options = {
  steps: {
    title: string
    description?: string
    icon?: string
    disabled?: boolean
  }[]
  vertical?: boolean
  linear?: boolean
}
const check = "M5 12l4 4L19 6"
function navigate(event: KeyboardEvent, list: HTMLOListElement) {
  const buttons = Array.from(list.querySelectorAll<HTMLButtonElement>("button:enabled"))
  const index = buttons.indexOf(event.target as HTMLButtonElement)
  const dir = getComputedStyle(list).direction === "rtl" ? -1 : 1
  const targets: Record<string, number> = {
    ArrowLeft: index - dir,
    ArrowRight: index + dir,
    ArrowUp: index - 1,
    ArrowDown: index + 1,
    Home: 0,
    End: buttons.length - 1,
  }
  const next = targets[event.key]
  if (next === undefined || index < 0) return
  event.preventDefault()
  buttons[(next + buttons.length) % buttons.length]?.focus()
}

export function Stepper({
  steps,
  vertical = false,
  linear = false,
  value,
  defaultValue = 1,
  onValueChange,
}: Options & {
  value?: number
  defaultValue?: number
  onValueChange?: (step: number) => void
}) {
  const [local, set] = React.useState(defaultValue)
  const current = value ?? local
  return (
    <>
      <style href="native-stepper" precedence="components">
        {css}
      </style>
      <nav
        className="ui-stepper"
        aria-label="Progress"
        data-slot="stepper"
        data-vertical={vertical}
      >
        <ol onKeyDown={(e) => navigate(e.nativeEvent, e.currentTarget)}>
          {steps.map((step, i) => (
            <li key={i} data-done={i + 1 < current}>
              <button
                type="button"
                aria-current={i + 1 === current ? "step" : undefined}
                disabled={step.disabled || (linear && i + 1 > current + 1)}
                onClick={() => {
                  if (value === undefined) set(i + 1)
                  onValueChange?.(i + 1)
                }}
              >
                <b aria-hidden="true">
                  {i + 1 < current || step.icon ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={i + 1 < current ? check : step.icon} />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </b>
                <span>
                  <strong>{step.title}</strong>
                  {step.description && <small>{step.description}</small>}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
