import * as React from "react"
import { LoaderCircleIcon } from "./icons"

const css = /* CSS */ `
.ui-spinner {
  width: 1rem;
  height: 1rem;
  animation: ui-spin 1s linear infinite;
}
@keyframes ui-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ui-spinner {
    animation: none;
  }
}
`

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
