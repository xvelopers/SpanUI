"use client"

import * as React from "react"
import css from "../styles/input-otp.css?raw"
import { otpPattern, otpValue } from "../core/input-otp"

type Props = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "type" | "children"
> & {
  children?: (code: string) => React.ReactNode
  alphanumeric?: boolean
  length?: number
  value?: string
  defaultValue?: string
  onValueChange?: (code: string) => void
}
export function InputOTP({
  children,
  alphanumeric = false,
  length = 6,
  defaultValue = "",
  value,
  onValueChange,
  onChange,
  ...props
}: Props) {
  const [local, set] = React.useState(defaultValue)
  const code = value ?? local
  return (
    <>
      <style href="native-input-otp" precedence="components">
        {css}
      </style>
      <div className="ui-input-otp" dir="ltr">
        <input
          autoComplete="one-time-code"
          inputMode={alphanumeric ? "text" : "numeric"}
          aria-label="One-time code"
          {...props}
          type="text"
          pattern={otpPattern(length, alphanumeric)}
          value={code}
          onChange={(e) => {
            const digits = otpValue(e.target.value, length, alphanumeric)
            e.target.value = digits
            set(digits)
            onValueChange?.(digits)
            onChange?.(e)
          }}
          onClick={(e) =>
            e.currentTarget.setSelectionRange(code.length, code.length)
          }
        />
        {children
          ? children(code)
          : Array.from({ length }, (_, i) => (
              <span
                key={i}
                aria-hidden="true"
                data-active={Math.min(code.length, length - 1) === i}
              >
                {code[i]}
              </span>
            ))}
      </div>
    </>
  )
}

/** @deprecated Use InputOTP. */
export const InputOtp = InputOTP
