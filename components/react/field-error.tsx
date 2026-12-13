import * as React from "react"

const css = /* CSS */ `
.ui-field-error {
  margin: 0;
  color: var(--destructive, light-dark(#b91c1c, #ff8080));
  font: inherit;
  font-size: .8125rem;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.ui-field-error:empty {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
`

export function FieldError({
  className = "",
  ...props
}: React.ComponentProps<"p">) {
  return (
    <>
      <style href="native-field-error" precedence="components">
        {css}
      </style>
      <p
        role="alert"
        aria-atomic="true"
        {...props}
        className={`ui-field-error ${className}`}
        data-slot="field-error"
      />
    </>
  )
}
