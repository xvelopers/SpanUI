import * as React from "react"
import css from "../styles/input.css?raw"

type InputProps = React.ComponentProps<"input">

export function Input({ className = "", ...props }: InputProps) {
  return (
    <>
      <style href="native-input" precedence="components">
        {css}
      </style>
      <input {...props} className={`ui-input ${className}`} data-slot="input" />
    </>
  )
}
