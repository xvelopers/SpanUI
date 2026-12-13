import * as React from "react"
import css from "../styles/typography.css?raw"

type Props = React.ComponentProps<"article">
export function Typography({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-typography" precedence="components">
        {css}
      </style>
      <article
        {...props}
        className={`ui-typography ${className}`}
        data-slot="typography"
      />
    </>
  )
}
