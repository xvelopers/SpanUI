import * as React from "react"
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
      <style
        href="native-input-otp-slot"
        precedence="components"
      >{`.ui-input-otp-slot {min-width:0}`}</style>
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
