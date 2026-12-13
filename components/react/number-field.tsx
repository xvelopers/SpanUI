"use client"

import { MinusIcon, PlusIcon } from "./icons"

import * as React from "react"
import css from "../styles/number-field.css?raw"
import { type Options, numberControl } from "../core/number-field"

export function NumberField({
  value,
  defaultValue = 0,
  onValueChange,
  ...props
}: Options & {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
}) {
  const id = React.useId()
  const [internal, set] = React.useState(defaultValue)
  const field = numberControl(props, value ?? internal, (n) => {
    if (value === undefined) set(n)
    onValueChange?.(n)
  })
  return (
    <>
      <style href="native-number-field" precedence="components">
        {css}
      </style>
      <div className="ui-number-field" data-slot="number-field">
        <label htmlFor={id}>{props.label}</label>
        <div>
          <input
            id={id}
            role="spinbutton"
            inputMode="decimal"
            autoComplete="off"
            disabled={props.disabled}
            aria-valuenow={field.value}
            aria-valuetext={field.text}
            aria-valuemin={props.min}
            aria-valuemax={props.max}
            defaultValue={field.text}
            ref={(node) => {
              if (node) node.value = field.text
            }}
            onKeyDown={(e) => field.key(e.nativeEvent, e.currentTarget)}
            onBlur={(e) => field.commit(e.currentTarget)}
          />
          <input
            type="hidden"
            name={props.name}
            value={field.value}
            disabled={props.disabled}
          />
          {[-1, 1].map((d) => (
            <button
              type="button"
              key={d}
              disabled={field.blocked(d)}
              aria-label={d < 0 ? "Decrease" : "Increase"}
              onClick={() => field.move(d)}
            >
              {d < 0 ? <MinusIcon /> : <PlusIcon />}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
