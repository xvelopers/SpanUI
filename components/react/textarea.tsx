import * as React from "react"

const css = /* CSS */ `
.ui-textarea {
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
  height: auto;
  min-height: 4rem;
  padding-block: 0.5rem;
  resize: vertical;
  field-sizing: content;
}
@media (min-width: 48rem) {
  .ui-textarea {
    font-size: 0.875rem;
  }
}
.ui-textarea::placeholder {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  opacity: 1;
}
.ui-textarea:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: color-mix(
    in oklab,
    var(--input, light-dark(#e5e5e5, #ffffff26)) 50%,
    transparent
  );
}
.ui-textarea:focus-visible {
  outline: 0;
  border-color: var(--ring, light-dark(#a1a1a1, #737373));
  box-shadow: 0 0 0 3px
    color-mix(
      in oklab,
      var(--ring, light-dark(#a1a1a1, #737373)) 50%,
      transparent
    );
}
.ui-textarea[aria-invalid="true"] {
  border-color: var(--destructive, light-dark(#dc2626, #ff6467));
  box-shadow: 0 0 0 3px light-dark(#dc262633, #ff646766);
}
@media (forced-colors: active) {
  .ui-textarea:focus-visible {
    outline: 2px solid Highlight;
  }
}
`

type TextareaProps = React.ComponentProps<"textarea">

export function Textarea({ className = "", ...props }: TextareaProps) {
  return (
    <>
      <style href="native-textarea" precedence="components">
        {css}
      </style>
      <textarea
        {...props}
        className={`ui-textarea ${className}`}
        data-slot="textarea"
      />
    </>
  )
}
