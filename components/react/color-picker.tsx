"use client"

import * as React from "react"
import css from "../styles/color-picker.css?raw"
import { pickerValue, setupColorPicker } from "../core/color-picker"

type Props = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "type" | "value" | "defaultValue" | "size" | "onChange" | "children"
> & {
  value?: string
  defaultValue?: string
  variant?: "default" | "circle" | "swatch" | "inline"
  native?: boolean
  swatchOnly?: boolean
  onValueChange?: (value: string) => void
}

export function ColorPicker({
  value,
  defaultValue = "#000000",
  swatchOnly = false,
  variant = swatchOnly ? "swatch" : "default",
  native = false,
  onValueChange,
  className = "",
  style,
  disabled,
  onInput,
  "aria-label": label = "Color",
  ...props
}: Props) {
  const root = React.useRef<HTMLSpanElement>(null)
  const api = React.useRef<ReturnType<typeof setupColorPicker> | null>(null)
  const current = React.useRef(value)
  React.useLayoutEffect(() => {
    const picker = setupColorPicker(root.current!, (initial) =>
      picker.sync(current.current ?? initial)
    )
    api.current = picker
    return () => {
      api.current = null
      picker.destroy()
    }
  }, [native, variant, label, disabled, props.form, props.title])
  React.useLayoutEffect(() => {
    current.current = value
    if (value !== undefined) api.current?.sync(value)
  })
  return (
    <>
      <style href="spanui-color-picker" precedence="components">
        {css}
      </style>
      <span
        ref={root}
        className={`ui-color-picker ${className}`}
        data-slot="color-picker"
        data-variant={variant}
        style={style}
      >
        <input
          {...props}
          type={native ? "color" : "hidden"}
          aria-label={label}
          disabled={disabled}
          defaultValue={pickerValue(value ?? defaultValue, native)}
          onInput={(event) => {
            onInput?.(event)
            onValueChange?.(event.currentTarget.value)
            if (value !== undefined)
              queueMicrotask(() => api.current?.sync(current.current))
          }}
        />
      </span>
    </>
  )
}
