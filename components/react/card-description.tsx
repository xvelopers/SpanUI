import * as React from "react"
export function CardDescription({
  className = "",
  ...props
}: React.ComponentProps<"p">) {
  return (
    <>
      <style
        href="native-card-description"
        precedence="components"
      >{`.ui-card-description {text-wrap:pretty}`}</style>
      <p
        {...props}
        className={`ui-card-description ${className}`}
        data-slot="card-description"
      />
    </>
  )
}
