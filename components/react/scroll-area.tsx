import * as React from "react"

const css = /* CSS */ `
.ui-scroll-area {
  overflow: auto;
  overscroll-behavior: contain;
  min-width: 0;
  box-sizing: border-box;
  scrollbar-width: thin;
  scrollbar-color: var(--border, light-dark(#e5e5e5, #ffffff1a)) transparent;
  border-radius: var(--radius, 0.625rem);
}
.ui-scroll-area:focus-visible {
  outline: 0;
  border-color: var(--ring, light-dark(#a1a1a1, #737373));
  box-shadow: 0 0 0 3px
    color-mix(
      in oklab,
      var(--ring, light-dark(#a1a1a1, #737373)) 50%,
      transparent
    );
}
.ui-scroll-area[aria-invalid="true"] {
  border-color: var(--destructive, light-dark(#dc2626, #ff6467));
  box-shadow: 0 0 0 3px light-dark(#dc262633, #ff646766);
}
@media (forced-colors: active) {
  .ui-scroll-area:focus-visible {
    outline: 2px solid Highlight;
  }
}
`
type Props = React.ComponentProps<"div">
export function ScrollArea({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-scroll-area" precedence="components">
        {css}
      </style>
      <div
        role="region"
        tabIndex={0}
        {...props}
        className={`ui-scroll-area ${className}`}
        data-slot="scroll-area"
      />
    </>
  )
}
