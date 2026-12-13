import * as React from "react"

const css = /* CSS */ `
.ui-input-group {
  display: flex;
  align-items: center;
  min-height: 2rem;
  box-sizing: border-box;
  min-width: 0;
  gap: 8px;
  padding-inline: 10px;
  border-radius: var(--radius, 0.625rem);
  border: 1px solid var(--input, var(--border, light-dark(#e5e5e5, #ffffff1a)));
  background: light-dark(transparent, #ffffff0b);
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-input-group:has([data-align^="block"]) {
  flex-direction: column;
  align-items: stretch;
  padding-block: 8px;
}
.ui-input-group > [data-align$="start"] {
  order: -1;
}
.ui-input-group:has(:disabled) {
  opacity: 0.5;
}
.ui-input-group > :is(input, textarea) {
  min-width: 0;
  flex: 1;
  font: inherit;
  color: var(--foreground, light-dark(#000, #fafafa));
  background: transparent;
  border: none;
  box-shadow: none;
  padding: 4px 0;
  outline: 0;
}
.ui-input-group > textarea {
  resize: vertical;
  min-height: 4rem;
}
.ui-input-group > svg {
  width: 1rem;
  height: 1rem;
}
.ui-input-group:focus-within {
  border-color: var(--ring, #a1a1a1);
  box-shadow: 0 0 0 3px #a1a1a180;
}
.ui-input-group:has([aria-invalid="true"]) {
  border-color: var(--destructive, light-dark(#dc2626, #ff6467));
  box-shadow: 0 0 0 3px
    color-mix(
      in srgb,
      var(--destructive, light-dark(#dc2626, #ff6467)) 20%,
      transparent
    );
}
.ui-input-group button {
  height: 1.5rem;
  padding: 0 6px;
  font-size: 0.75rem;
}
`
type Props = React.ComponentProps<"div">
export function InputGroup({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-input-group" precedence="components">
        {css}
      </style>
      <div
        role="group"
        {...props}
        className={`ui-input-group ${className}`}
        data-slot="input-group"
      />
    </>
  )
}
