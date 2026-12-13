import * as React from "react"
import css from "../styles/collapsible.css?raw"

type Props = React.ComponentProps<"details">
export function Collapsible({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-collapsible" precedence="components">
        {css}
      </style>
      <details
        {...props}
        className={`ui-collapsible ${className}`}
        data-slot="collapsible"
      />
    </>
  )
}
