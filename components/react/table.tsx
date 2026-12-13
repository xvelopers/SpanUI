import * as React from "react"
import css from "../styles/table.css?raw"

type Props = React.ComponentProps<"div">
export function Table({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-table" precedence="components">
        {css}
      </style>
      <div {...props} className={`ui-table ${className}`} data-slot="table" />
    </>
  )
}
