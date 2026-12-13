import * as React from "react"
import css from "../styles/direction.css?raw"

type Props = React.ComponentProps<"div">
export function Direction({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-direction" precedence="components">
        {css}
      </style>
      <div
        dir="auto"
        {...props}
        className={`ui-direction ${className}`}
        data-slot="direction"
      />
    </>
  )
}
