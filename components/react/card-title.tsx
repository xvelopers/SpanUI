import * as React from "react"
import css from "../styles/card-title.css?raw"

export function CardTitle({
  className = "",
  ...props
}: React.ComponentProps<"h3">) {
  return (
    <>
      <style href="native-card-title" precedence="components">
        {css}
      </style>
      <h3
        {...props}
        className={`ui-card-title ${className}`}
        data-slot="card-title"
      />
    </>
  )
}
