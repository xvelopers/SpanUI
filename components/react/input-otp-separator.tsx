import * as React from "react"
import css from "../styles/input-otp-separator.css?raw"

export function InputOTPSeparator({
  children = "−",
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style href="native-input-otp-separator" precedence="components">
        {css}
      </style>
      <div
        aria-hidden="true"
        {...props}
        className={`ui-input-otp-separator ${className}`}
        data-slot="input-otp-separator"
      >
        {children}
      </div>
    </>
  )
}
