import * as React from "react"
import css from "../styles/alert.css?raw"

type Props = React.ComponentProps<"div"> & {
  variant?: "default" | "destructive"
}
export function Alert({
  variant = "default",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-alert" precedence="components">
        {css}
      </style>
      <div
        role="alert"
        data-variant={variant}
        {...props}
        className={`ui-alert ${className}`}
        data-slot="alert"
      />
    </>
  )
}
