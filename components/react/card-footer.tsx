import * as React from "react"

const css = /* CSS */ `
.ui-card-footer {min-width:0; overflow-wrap:anywhere;}
`
export function CardFooter({
  className = "",
  ...props
}: React.ComponentProps<"footer">) {
  return (
    <>
      <style href="native-card-footer" precedence="components">
        {css}
      </style>
      <footer
        {...props}
        className={`ui-card-footer ${className}`}
        data-slot="card-footer"
      />
    </>
  )
}
