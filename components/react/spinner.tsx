import * as React from "react"
import { LoaderCircleIcon } from "./icons"
import css from "../styles/spinner.css?raw"

type SpinnerProps = React.ComponentProps<"svg">

export function Spinner({ className = "", ...props }: SpinnerProps) {
  return (
    <>
      <style href="native-spinner" precedence="components">
        {css}
      </style>
      <LoaderCircleIcon
        role="status"
        aria-label="Loading"
        aria-hidden={false}
        {...props}
        className={`ui-spinner ${className}`}
        data-slot="spinner"
      />
    </>
  )
}
