import * as React from "react"
import css from "../styles/pagination.css?raw"

type Props = React.ComponentProps<"nav">
export function Pagination({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-pagination" precedence="components">
        {css}
      </style>
      <nav
        aria-label="Pagination"
        {...props}
        className={`ui-pagination ${className}`}
        data-slot="pagination"
      />
    </>
  )
}
