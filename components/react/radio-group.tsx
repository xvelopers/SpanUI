import * as React from "react"

const css = /* CSS */ `
.ui-radio-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.875rem;
  line-height: 1rem;
}
.ui-radio-group[data-orientation="horizontal"] {
  flex-direction: row;
  flex-wrap: wrap;
}
.ui-radio-group label {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 500;
}
.ui-radio-group label:has(:disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}
.ui-radio-group input[type="radio"] {
  box-sizing: border-box;
  appearance: none;
  width: 1rem;
  height: 1rem;
  margin: 0;
  border: 1px solid var(--input, var(--border, light-dark(#e5e5e5, #ffffff1a)));
  border-radius: 100%;
  background: light-dark(transparent, #ffffff0b);
}
.ui-radio-group input:checked {
  background: radial-gradient(
    circle,
    var(--background, light-dark(#fff, #0a0a0a)) 0 3px,
    var(--foreground, light-dark(#000, #fafafa)) 3.5px
  );
  border-color: var(--foreground, light-dark(#000, #fafafa));
}
.ui-radio-group input:focus-visible {
  outline: 3px solid #a1a1a180;
}
.ui-radio-group input[aria-invalid="true"] {
  border-color: var(--destructive, light-dark(#dc2626, #ff6467));
}
@media (forced-colors: active) {
  .ui-radio-group input[type="radio"] {
    appearance: auto;
  }
}
`
type Props = React.ComponentProps<"div"> & {
  orientation?: "vertical" | "horizontal"
}
export function RadioGroup({
  orientation = "vertical",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-radio-group" precedence="components">
        {css}
      </style>
      <div
        role="radiogroup"
        data-orientation={orientation}
        {...props}
        className={`ui-radio-group ${className}`}
        data-slot="radio-group"
      />
    </>
  )
}
