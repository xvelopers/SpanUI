import * as React from "react"
import css from "../styles/marker.css?raw"

type Props = React.ComponentProps<"div"> & {
  variant?: "default" | "separator" | "bordered"
}
export function Marker({
  variant = "default",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-marker" precedence="components">
        {css}
      </style>
      <div
        data-variant={variant}
        {...props}
        className={`ui-marker ${className}`}
        data-slot="marker"
      />
    </>
  )
}
