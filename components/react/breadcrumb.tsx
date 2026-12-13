import * as React from "react"
import css from "../styles/breadcrumb.css?raw"

type Props = React.ComponentProps<"nav">
export function Breadcrumb({ className = "", ...props }: Props) {
  return (
    <>
      <style href="native-breadcrumb" precedence="components">
        {css}
      </style>
      <nav
        aria-label="Breadcrumb"
        {...props}
        className={`ui-breadcrumb ${className}`}
        data-slot="breadcrumb"
      />
    </>
  )
}
