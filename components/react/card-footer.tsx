import * as React from "react"
import css from "../styles/card-footer.css?raw"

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
