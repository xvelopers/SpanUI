import * as React from "react"
export function InputOTPGroup({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style
        href="native-input-otp-group"
        precedence="components"
      >{`.ui-input-otp-group {display:flex;min-width:0}`}</style>
      <div
        {...props}
        className={`ui-input-otp-group ${className}`}
        data-slot="input-otp-group"
      />
    </>
  )
}
