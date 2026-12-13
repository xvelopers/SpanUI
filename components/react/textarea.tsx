import * as React from "react"
import css from "../styles/textarea.css?raw"

type TextareaProps = React.ComponentProps<"textarea">

export function Textarea({ className = "", ...props }: TextareaProps) {
  return (
    <>
      <style href="native-textarea" precedence="components">
        {css}
      </style>
      <textarea
        {...props}
        className={`ui-textarea ${className}`}
        data-slot="textarea"
      />
    </>
  )
}
