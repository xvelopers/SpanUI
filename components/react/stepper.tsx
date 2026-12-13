"use client"

import * as React from "react"
import css from "../styles/stepper.css?raw"
import { type Options, check, navigate } from "../core/stepper"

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
