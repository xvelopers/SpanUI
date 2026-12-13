import * as React from "react"
import css from "../styles/input-otp-slot.css?raw"

export function InputOTPSlot({
  code,
  index,
  length = 6,
  className = "",
  ...props
}: React.ComponentProps<"span"> & {
  code: string
  index: number
  length?: number
}) {
  return (
    <>
      <style href="native-input-otp-slot" precedence="components">
        {css}
      </style>
      <span
        aria-hidden="true"
        {...props}
        data-active={Math.min(code.length, length - 1) === index}
        className={`ui-input-otp-slot ${className}`}
        data-slot="input-otp-slot"
      >
        {code[index]}
      </span>
    </>
  )
}
