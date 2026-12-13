import * as React from "react"
import css from "../styles/card-description.css?raw"

export function CardDescription({
  className = "",
  ...props
}: React.ComponentProps<"p">) {
  return (
    <>
      <style href="native-card-description" precedence="components">
        {css}
      </style>
      <p
        {...props}
        className={`ui-card-description ${className}`}
        data-slot="card-description"
      />
    </>
  )
}
