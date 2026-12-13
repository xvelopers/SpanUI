import * as React from "react"
import css from "../styles/message.css?raw"

type Props = React.ComponentProps<"article"> & { align?: "start" | "end" }
export function Message({ align = "start", className = "", ...props }: Props) {
  return (
    <>
      <style href="native-message" precedence="components">
        {css}
      </style>
      <article
        data-align={align}
        {...props}
        className={`ui-message ${className}`}
        data-slot="message"
      />
    </>
  )
}
