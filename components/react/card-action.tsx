import * as React from "react"
import css from "../styles/card-action.css?raw"

export function CardAction({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style href="native-card-action" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-card-action ${className}`}
        data-slot="card-action"
      />
    </>
  )
}
