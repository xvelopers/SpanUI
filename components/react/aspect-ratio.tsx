import * as React from "react"
import css from "../styles/aspect-ratio.css?raw"

type Props = React.ComponentProps<"div"> & { ratio?: number }
export function AspectRatio({ ratio = 1, className = "", ...props }: Props) {
  return (
    <>
      <style href="native-aspect-ratio" precedence="components">
        {css}
      </style>
      <div
        {...props}
        style={{ aspectRatio: ratio, ...props.style }}
        className={`ui-aspect-ratio ${className}`}
        data-slot="aspect-ratio"
      />
    </>
  )
}
