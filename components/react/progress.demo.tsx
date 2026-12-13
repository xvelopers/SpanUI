"use client"

import * as React from "react"

import { Progress } from "./progress"

export default function Example() {
  const [progress, setProgress] = React.useState(13)
  React.useEffect(() => {
    const timer = setTimeout(() => setProgress(66), 500)
    return () => clearTimeout(timer)
  }, [])
  return (
    <Progress aria-label="Upload" style={{ width: "60%" }} value={progress} />
  )
}
