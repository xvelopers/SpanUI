import * as React from "react"
import css from "../styles/card-content.css?raw"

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
