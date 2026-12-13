import * as React from "react"
import css from "../styles/card-header.css?raw"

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
