import * as React from "react"

const css = /* CSS */ `
.ui-card-header {min-width:0; overflow-wrap:anywhere;}
`
export function CardHeader({
  className = "",
  ...props
}: React.ComponentProps<"header">) {
  return (
    <>
      <style href="native-card-header" precedence="components">
        {css}
      </style>
      <header
        {...props}
        className={`ui-card-header ${className}`}
        data-slot="card-header"
      />
    </>
  )
}
