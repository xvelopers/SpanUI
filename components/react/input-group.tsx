import * as React from "react"
import css from "../styles/input-group.css?raw"

type Props = React.ComponentProps<"div">
export function InputGroup({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-input-group" precedence="components">
        {css}
      </style>
      <div
        role="group"
        {...props}
        className={`ui-input-group ${className}`}
        data-slot="input-group"
      />
    </>
  )
}
