import * as React from "react"
import css from "../styles/native-select.css?raw"

type NativeSelectProps = Omit<React.ComponentProps<"select">, "size"> & {
  size?: "default" | "sm"
}

export function NativeSelect({
  size = "default",
  className = "",
  ...props
}: NativeSelectProps) {
  return (
    <>
      <style href="native-native-select" precedence="components">
        {css}
      </style>
      <select
        data-size={size}
        {...props}
        className={`ui-native-select ${className}`}
        data-slot="native-select"
      />
    </>
  )
}
