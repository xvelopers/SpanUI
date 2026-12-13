import * as React from "react"
export function CardTitle({
  className = "",
  ...props
}: React.ComponentProps<"h3">) {
  return (
    <>
      <style
        href="native-card-title"
        precedence="components"
      >{`.ui-card-title {text-wrap:balance}`}</style>
      <h3
        {...props}
        className={`ui-card-title ${className}`}
        data-slot="card-title"
      />
    </>
  )
}
