"use client"

import * as React from "react"

import { ScrollArea } from "./scroll-area"

function mount(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const tags = root.querySelector("[data-tags]")!
  for (let i = 50; i > 0; i--) {
    const tag = document.createElement("div")
    tag.textContent = "v1.2.0-beta." + i
    tags.append(tag)
  }
  return () => controller.abort()
}
const styles = /* CSS */ `
[data-tags] > div {
  padding-block: 8px;
  border-bottom: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
}
`

export default function Example() {
  const host = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => mount(host.current!), [])
  return (
    <div
      style={{
        width: "100%",
        minWidth: "0",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        justifyItems: "center",
        gap: "12px",
        fontSize: "14px",
        lineHeight: "20px",
      }}
      ref={host}
    >
      <style>{styles}</style>
      <ScrollArea
        aria-label="Tags"
        style={{
          width: "12rem",
          height: "18rem",
          border: "1px solid var(--border,light-dark(#e5e5e5,#ffffff1a))",
          padding: "16px",
          lineHeight: "20px",
        }}
      >
        <strong
          style={{ fontWeight: "500", display: "block", marginBottom: "4px" }}
        >
          Tags
        </strong>
        <div data-tags=""></div>
      </ScrollArea>
    </div>
  )
}
