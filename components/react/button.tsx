import * as React from "react"
import css from "../styles/button.css?raw"

type ButtonProps = React.ComponentProps<"button"> & {
  variant?:
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | "destructive"
    | "link"
  size?:
    | "default"
    | "xs"
    | "sm"
    | "lg"
    | "icon"
    | "icon-xs"
    | "icon-sm"
    | "icon-lg"
}

export function Button({
  variant = "default",
  size = "default",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <>
      <style href="native-button" precedence="components">
        {css}
      </style>
      <button
        data-slot="button"
        {...props}
        type={type}
        className={`ui-button ${className}`}
        data-variant={variant}
        data-size={size}
      />
    </>
  )
}
