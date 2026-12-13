import * as React from "react"
import css from "../styles/segmented-control.css?raw"

type Props = React.ComponentPropsWithoutRef<"fieldset"> & {
  as?: "fieldset" | "nav"
  size?: "sm" | "md" | "lg"
  fullWidth?: boolean
}

export function SegmentedControl({
  as: Root = "fieldset",
  size = "md",
  fullWidth = false,
  className = "",
  disabled,
  ...props
}: Props) {
  return (
    <>
      <style href="native-segmented-control" precedence="components">
        {css}
      </style>
      <Root
        {...props}
        disabled={Root === "fieldset" ? disabled : undefined}
        className={`ui-segmented-control ${className}`}
        data-slot="segmented-control"
        data-size={size}
        data-full-width={fullWidth || undefined}
      />
    </>
  )
}
