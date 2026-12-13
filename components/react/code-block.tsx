"use client"

import * as React from "react"

const css = /* CSS */ `
.ui-code-block {
  margin: 0;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: calc(var(--radius, 0.625rem) * 1.4);
  overflow: hidden;
  background: light-dark(#fafafa, #171717);
  font-size: 0.8125rem;
  line-height: 1.5rem;
}
.ui-code-block figcaption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  font-family: monospace;
}
.ui-code-block button {
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 6px;
  padding: 4px 8px;
}
.ui-code-block button:hover {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-code-block pre {
  margin: 0;
  padding: 12px 16px;
  max-height: var(--code-height, 24rem);
  overflow: auto;
  tab-size: 2;
}
.ui-code-block code {
  counter-reset: line;
}
.ui-code-block code > span {
  display: block;
}
.ui-code-block[data-numbered] code > span:before {
  content: counter(line);
  counter-increment: line;
  display: inline-block;
  width: 2em;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  user-select: none;
}
.ui-code-block [data-add] {
  background: #16a34a24;
}
.ui-code-block [data-remove] {
  background: #dc262624;
}
`
function setup(root: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  const button = root.querySelector<HTMLButtonElement>("[data-copy]")
  const label = button ? Array.from(button.childNodes) : []
  let timer = 0
  button?.addEventListener(
    "click",
    async () => {
      const code = root.querySelector("code")
      if (!code) return
      try {
        await navigator.clipboard.writeText(
          code.children.length &&
            Array.from(code.children).every((el) => el.tagName === "SPAN")
            ? Array.from(code.children, (el) => el.textContent).join("\n")
            : code.innerText
        )
        button.textContent = "Copied"
      } catch {
        button.textContent = "Copy failed"
      }
      clearTimeout(timer)
      timer = window.setTimeout(() => button.replaceChildren(...label), 1800)
    },
    { signal }
  )
  signal.addEventListener("abort", () => clearTimeout(timer))
  return () => controller.abort()
}
export function CodeBlock({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"figure">) {
  const root = React.useRef<HTMLElement>(null)
  React.useEffect(() => setup(root.current!), [])
  return (
    <>
      <style href="native-code-block" precedence="components">
        {css}
      </style>
      <figure
        {...props}
        className={`ui-code-block ${className}`}
        data-slot="code-block"
        ref={root}
      />
    </>
  )
}
