"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-input-otp {
  display: inline-flex;
  position: relative;
  max-width: 100%;
  border-radius: var(--radius, 0.625rem);
  font: inherit;
  font-size: 0.875rem;
}
.ui-input-otp input {
  box-sizing: border-box;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  z-index: 2;
  cursor: text;
}
.ui-input-otp span {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 2rem;
  height: 2rem;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-inline-end: 0;
  user-select: none;
  font-variant-numeric: tabular-nums;
}
.ui-input-otp span:first-of-type {
  border-radius: var(--radius, 0.625rem) 0 0 var(--radius, 0.625rem);
}
.ui-input-otp span:last-child {
  border-inline-end: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: 0 var(--radius, 0.625rem) var(--radius, 0.625rem) 0;
}
.ui-input-otp:focus-within span[data-active="true"] {
  z-index: 1;
  box-shadow: 0 0 0 3px #a1a1a180;
  border-color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.ui-input-otp:focus-within span[data-active="true"]:empty:after {
  content: "";
  height: 1rem;
  width: 1px;
  background: currentColor;
  animation: otp-blink 1s steps(2) infinite;
}
.ui-input-otp:has(:disabled) {
  opacity: 0.5;
}
.ui-input-otp:has([aria-invalid="true"]) {
  box-shadow: 0 0 0 2px var(--destructive, #dc2626);
}
@keyframes otp-blink {
  50% {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ui-input-otp span:after {
    animation: none !important;
  }
}
`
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
          pattern={(alphanumeric ? "[a-zA-Z0-9]{" : "[0-9]{") + length + "}"}
          value={code}
          onChange={(e) => {
            const digits = e.target.value
              .replace(alphanumeric ? /[^a-zA-Z0-9]/g : /\D/g, "")
              .slice(0, length)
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
