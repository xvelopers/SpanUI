import * as React from "react"
import css from "../styles/kbd.css?raw"

type KbdProps = React.ComponentProps<"kbd">

export function Kbd({ className = "", ...props }: KbdProps) {
  return (
    <>
      <style href="native-kbd" precedence="components">
        {css}
      </style>
      <kbd {...props} className={`ui-kbd ${className}`} data-slot="kbd" />
    </>
  )
}
