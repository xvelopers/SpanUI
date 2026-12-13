import * as React from "react"
import css from "../styles/attachment.css?raw"

type Props = React.ComponentProps<"div"> & {
  orientation?: "vertical" | "horizontal"
  size?: "default" | "sm" | "xs"
  state?: "idle" | "uploading" | "processing" | "done" | "ready" | "error"
}
export function Attachment({
  orientation = "horizontal",
  state = "done",
  size = "default",
  className = "",
  ...props
}: Props) {
  return (
    <>
      <style href="native-attachment" precedence="components">
        {css}
      </style>
      <div
        data-orientation={orientation}
        data-state={state}
        data-size={size}
        {...props}
        className={`ui-attachment ${className}`}
        data-slot="attachment"
      />
    </>
  )
}
