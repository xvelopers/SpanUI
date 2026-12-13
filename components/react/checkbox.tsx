"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-checkbox {
  appearance: none;
  box-sizing: border-box;
  position: relative;
  display: inline-grid;
  vertical-align: middle;
  align-items: center;
  flex-shrink: 0;
  margin: 0;
  padding: 0;
  border: 1px solid var(--input, light-dark(#e5e5e5, #ffffff26));
  border-radius: 4px;
  width: 1rem;
  height: 1rem;
  background: light-dark(transparent, #ffffff0b);
  transition:
    background-color 0.15s,
    border-color 0.15s,
    box-shadow 0.15s;
}
.ui-checkbox:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ui-checkbox:checked,
.ui-checkbox:indeterminate {
  background: var(--primary, light-dark(#000, #e5e5e5));
  border-color: var(--primary, light-dark(#000, #e5e5e5));
}
.ui-checkbox {
  justify-items: center;
}
.ui-checkbox:checked::before {
  content: "";
  box-sizing: border-box;
  width: 0.35rem;
  height: 0.62rem;
  border: solid var(--primary-foreground, light-dark(white, #171717));
  border-width: 0 1.6px 1.6px 0;
  transform: translateY(-1px) rotate(45deg);
}
.ui-checkbox:indeterminate::before {
  content: "";
  width: 0.6rem;
  height: 2px;
  background: var(--primary-foreground, light-dark(white, #171717));
  border: 0;
  transform: none;
}
.ui-checkbox:focus-visible {
  outline: 0;
  border-color: var(--ring, light-dark(#a1a1a1, #737373));
  box-shadow: 0 0 0 3px
    color-mix(
      in oklab,
      var(--ring, light-dark(#a1a1a1, #737373)) 50%,
      transparent
    );
}
.ui-checkbox[aria-invalid="true"] {
  border-color: var(--destructive, light-dark(#dc2626, #ff6467));
  box-shadow: 0 0 0 3px light-dark(#dc262633, #ff646766);
}
@media (forced-colors: active) {
  .ui-checkbox:focus-visible {
    outline: 2px solid Highlight;
  }
}
@media (forced-colors: active) {
  .ui-checkbox {
    appearance: auto;
  }
  .ui-checkbox::before {
    display: none;
  }
}
`

type CheckboxProps = Omit<React.ComponentProps<"input">, "type" | "size"> & {
  indeterminate?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export function Checkbox({
  indeterminate = false,
  ref,
  className = "",
  onChange,
  onCheckedChange,
  ...props
}: CheckboxProps) {
  return (
    <>
      <style href="native-checkbox" precedence="components">
        {css}
      </style>
      <input
        {...props}
        type="checkbox"
        data-slot="checkbox"
        className={`ui-checkbox ${className}`}
        ref={(node) => {
          if (node) node.indeterminate = indeterminate
          if (typeof ref === "function") return ref(node)
          if (ref) ref.current = node
        }}
        onChange={(event) => {
          onChange?.(event)
          onCheckedChange?.(event.currentTarget.checked)
        }}
      />
    </>
  )
}
