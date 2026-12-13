import * as React from "react"
import css from "../styles/skeleton.css?raw"

type SkeletonProps = React.ComponentProps<"div">

export function Skeleton({ className = "", ...props }: SkeletonProps) {
  return (
    <>
      <style href="native-skeleton" precedence="components">
        {css}
      </style>
      <div
        aria-hidden="true"
        {...props}
        className={`ui-skeleton ${className}`}
        data-slot="skeleton"
      />
    </>
  )
}
