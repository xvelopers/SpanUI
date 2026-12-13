import * as React from "react"
import css from "../styles/card.css?raw"

type Props = React.ComponentProps<"article"> & {
  size?: "default" | "sm" | "lg"
}
export function Card({ size = "default", className = "", ...props }: Props) {
  return (
    <>
      <style href="native-card" precedence="components">
        {css}
      </style>
      <article
        data-size={size}
        {...props}
        className={`ui-card ${className}`}
        data-slot="card"
      />
    </>
  )
}
