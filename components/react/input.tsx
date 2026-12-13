import * as React from "react"

const css = /* CSS */ `
.ui-input {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 0.25rem 0.625rem;
  height: 2rem;
  border: 1px solid var(--input, light-dark(#e5e5e5, #ffffff26));
  border-radius: var(--radius, 0.625rem);
  background: light-dark(transparent, #ffffff0b);
  color: inherit;
  font: inherit;
  font-size: 1rem;
  line-height: 1.25rem;
  transition:
    background-color 0.15s,
    border-color 0.15s,
    box-shadow 0.15s;
}
@media (min-width: 48rem) {
  .ui-input {
    font-size: 0.875rem;
  }
}
.ui-input::placeholder {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  opacity: 1;
}
.ui-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: color-mix(
    in oklab,
    var(--input, light-dark(#e5e5e5, #ffffff26)) 50%,
    transparent
  );
}
.ui-input:focus-visible {
  outline: 0;
  border-color: var(--ring, light-dark(#a1a1a1, #737373));
  box-shadow: 0 0 0 3px
    color-mix(
      in oklab,
      var(--ring, light-dark(#a1a1a1, #737373)) 50%,
      transparent
    );
}
.ui-input[aria-invalid="true"] {
  border-color: var(--destructive, light-dark(#dc2626, #ff6467));
  box-shadow: 0 0 0 3px light-dark(#dc262633, #ff646766);
}
@media (forced-colors: active) {
  .ui-input:focus-visible {
    outline: 2px solid Highlight;
  }
}
.ui-input::file-selector-button {
  display: inline-flex;
  height: 1.5rem;
  align-items: center;
  margin-inline-end: 0.375rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 500;
}
`

type InputProps = React.ComponentProps<"input">

export function Input({ className = "", ...props }: InputProps) {
  return (
    <>
      <style href="native-input" precedence="components">
        {css}
      </style>
      <input {...props} className={`ui-input ${className}`} data-slot="input" />
    </>
  )
}
