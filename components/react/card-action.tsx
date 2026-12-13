import * as React from "react"
export function CardAction({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <>
      <style
        href="native-card-action"
        precedence="components"
      >{`.ui-card-action {align-self:start}`}</style>
      <div
        {...props}
        className={`ui-card-action ${className}`}
        data-slot="card-action"
      />
    </>
  )
}
