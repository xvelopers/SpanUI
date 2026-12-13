"use client"

import * as React from "react"
import css from "../styles/slider.css?raw"
import { sliderFill } from "../core/slider"

type Props = Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "min" | "max"
> & { min?: number; max?: number; value?: number; defaultValue?: number }
export function Slider({
  min = 0,
  max = 100,
  value,
  defaultValue = (min + max) / 2,
  onChange,
  style,
  className = "",
  ...props
}: Props) {
  const [local, set] = React.useState(defaultValue)
  return (
    <>
      <style href="native-slider" precedence="components">
        {css}
      </style>
      <input
        {...props}
        type="range"
        min={min}
        max={max}
        value={value ?? local}
        onChange={(event) => {
          set(event.target.valueAsNumber)
          onChange?.(event)
        }}
        className={"ui-slider " + className}
        style={
          {
            ...style,
            "--fill": sliderFill(value ?? local, min, max),
          } as React.CSSProperties
        }
      />
    </>
  )
}
