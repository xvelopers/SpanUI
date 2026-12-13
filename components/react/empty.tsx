import * as React from "react"
import css from "../styles/empty.css?raw"

type Props = React.ComponentProps<"section">
export function Empty({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-empty" precedence="components">
        {css}
      </style>
      <section
        {...props}
        className={`ui-empty ${className}`}
        data-slot="empty"
      />
    </>
  )
}
