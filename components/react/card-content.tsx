import * as React from "react"

const css = /* CSS */ `
.ui-card-content {min-width:0; overflow-wrap:anywhere;}
`
export function CardContent({
  className = "",
  ...props
}: React.ComponentProps<"section">) {
  return (
    <>
      <style href="native-card-content" precedence="components">
        {css}
      </style>
      <section
        {...props}
        className={`ui-card-content ${className}`}
        data-slot="card-content"
      />
    </>
  )
}
