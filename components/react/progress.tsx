import * as React from "react"
import css from "../styles/progress.css?raw"

type ProgressProps = React.ComponentProps<"progress">

export function Progress({ className = "", ...props }: ProgressProps) {
  return (
    <>
      <style href="native-progress" precedence="components">
        {css}
      </style>
      <progress
        max={100}
        {...props}
        className={`ui-progress ${className}`}
        data-slot="progress"
      />
    </>
  )
}
