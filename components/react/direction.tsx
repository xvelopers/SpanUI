import * as React from "react"

const css = /* CSS */ `
.ui-direction {
  unicode-bidi: isolate;
  text-align: start;
  min-width: 0;
}
`
type Props = React.ComponentProps<"div">
export function Direction({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-direction" precedence="components">
        {css}
      </style>
      <div
        dir="auto"
        {...props}
        className={`ui-direction ${className}`}
        data-slot="direction"
      />
    </>
  )
}
