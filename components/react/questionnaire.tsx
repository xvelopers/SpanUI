"use client"

import * as React from "react"
import css from "../styles/questionnaire.css?raw"
import { setup } from "../core/questionnaire"

export function Questionnaire({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"form">) {
  const root = React.useRef<HTMLFormElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-questionnaire" precedence="components">
        {css}
      </style>
      <form
        {...props}
        className={`ui-questionnaire ${className}`}
        data-slot="questionnaire"
        ref={root}
      />
    </>
  )
}
