import * as React from "react"
import css from "../styles/accordion.css?raw"

type Props = React.ComponentProps<"div">
export function Accordion({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-accordion" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-accordion ${className}`}
        data-slot="accordion"
      />
    </>
  )
}
