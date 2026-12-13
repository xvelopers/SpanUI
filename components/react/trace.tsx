import * as React from "react"
import css from "../styles/trace.css?raw"

type Props = React.ComponentProps<"div">
export function Trace({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-trace" precedence="components">
        {css}
      </style>
      <div {...props} className={`ui-trace ${className}`} data-slot="trace" />
    </>
  )
}
