import * as React from "react"

const css = /* CSS */ `
.ui-field-description {margin:0;color:var(--muted-foreground,light-dark(#737373,#a1a1a1));font-size:.8125rem;line-height:1.5;overflow-wrap:anywhere;}
`
export function FieldDescription({
  className = "",
  ...props
}: React.ComponentProps<"p">) {
  return (
    <>
      <style href="native-field-description" precedence="components">
        {css}
      </style>
      <p
        {...props}
        className={`ui-field-description ${className}`}
        data-slot="field-description"
      />
    </>
  )
}
