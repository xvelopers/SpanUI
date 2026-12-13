import * as React from "react"
import css from "../styles/input-otp-group.css?raw"

export function InputOTPGroup({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style href="native-input-otp-group" precedence="components">
        {css}
      </style>
      <div
        {...props}
        className={`ui-input-otp-group ${className}`}
        data-slot="input-otp-group"
      />
    </>
  )
}
