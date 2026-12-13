import * as React from "react"

const css = /* CSS */ `
.ui-aspect-ratio {
  position: relative;
  width: 100%;
  min-width: 0;
  overflow: hidden;
}
.ui-aspect-ratio > :is(img, video, iframe) {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  object-fit: cover;
}
`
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
