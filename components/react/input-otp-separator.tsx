import * as React from "react"
export function InputOTPSeparator({
  children = "−",
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style
        href="native-input-otp-separator"
        precedence="components"
      >{`.ui-input-otp-separator {display:grid;place-items:center;padding-inline:.5rem}`}</style>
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
