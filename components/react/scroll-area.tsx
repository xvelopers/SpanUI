import * as React from "react"
import css from "../styles/scroll-area.css?raw"

type Props = React.ComponentProps<"div">
export function ScrollArea({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-scroll-area" precedence="components">
        {css}
      </style>
      <div
        role="region"
        tabIndex={0}
        {...props}
        className={`ui-scroll-area ${className}`}
        data-slot="scroll-area"
      />
    </>
  )
}
