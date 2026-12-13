import * as React from "react"

const css = /* CSS */ `
.ui-skeleton {
  border-radius: calc(var(--radius, 0.625rem) * 0.8);
  background: var(--muted, light-dark(#f5f5f5, #262626));
  animation: ui-skeleton-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes ui-skeleton-pulse {
  50% {
    opacity: 0.5;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ui-skeleton {
    animation: none;
  }
}
`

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
