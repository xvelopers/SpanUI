"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-slider {
  appearance: none;
  display: block;
  width: 100%;
  height: 1rem;
  margin: 0;
  padding: 0;
  cursor: pointer;
  background: linear-gradient(
      to right,
      var(--primary, light-dark(black, #e5e5e5)) var(--fill),
      var(--muted, light-dark(#f5f5f5, #262626)) var(--fill)
    )
    center/100% 4px no-repeat;
  accent-color: var(--primary, light-dark(black, #e5e5e5));
}
.ui-slider:dir(rtl) {
  background-image: linear-gradient(
    to left,
    var(--primary, light-dark(black, #e5e5e5)) var(--fill),
    var(--muted, light-dark(#f5f5f5, #262626)) var(--fill)
  );
}
.ui-slider::-webkit-slider-thumb {
  box-sizing: border-box;
  appearance: none;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  background: var(--background, light-dark(#fff, #0a0a0a));
  border: 1px solid light-dark(#0004, #fff6);
  box-shadow: 0 1px 3px #0001;
}
.ui-slider::-moz-range-thumb {
  box-sizing: border-box;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  background: var(--background, light-dark(#fff, #0a0a0a));
  border: 1px solid light-dark(#0004, #fff6);
}
.ui-slider:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ui-slider:focus-visible {
  outline: 2px solid var(--muted-foreground, light-dark(#737373, #a1a1a1));
  outline-offset: 3px;
  border-radius: 6px;
}
@media (forced-colors: active) {
  .ui-slider {
    appearance: auto;
  }
}
`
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
  const percent = (value ?? local) - min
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
            "--fill":
              Math.min(100, Math.max(0, (100 * percent) / (max - min || 1))) +
              "%",
          } as React.CSSProperties
        }
      />
    </>
  )
}
