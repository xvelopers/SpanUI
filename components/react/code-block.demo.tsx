"use client"

import { CopyIcon, DownloadIcon, FileCodeIcon, WrapTextIcon } from "./icons"

import * as React from "react"

import { CodeBlock } from "./code-block"

const snippet =
  'import { streamText } from "ai"\n\nexport async function POST(request: Request) {\n  const { messages } = await request.json()\n\n  const result = streamText({\n    model: "anthropic/claude-sonnet-4.5",\n    system: "You are a helpful assistant. Answer in one short paragraph.",\n    messages,\n  })\n\n  return result.toUIMessageStreamResponse()\n}'
function mount(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const pre = root.querySelector("pre")!
  const content = root.querySelector("code")!
  const wrap = root.querySelector("button")!
  content.replaceChildren()
  snippet.split("\n").forEach((line, i) => {
    const row = document.createElement("span")
    if (i >= 5 && i <= 9) row.dataset.highlight = ""
    const parts = line.split(
      /("(?:[^"]*)"|\b(?:import|from|export|async|function|const|await|return|POST|Request|streamText|json|toUIMessageStreamResponse)\b)/g
    )
    for (const [j, text] of parts.entries()) {
      if (j % 2 === 0) {
        row.append(text)
        continue
      }
      const token = document.createElement("span")
      token.textContent = text
      token.dataset.token = text.startsWith('"')
        ? "string"
        : /^(POST|Request|streamText|json|toUI)/.test(text)
          ? "call"
          : "keyword"
      row.append(token)
    }
    content.append(row)
  })
  wrap.addEventListener(
    "click",
    () => {
      const on = wrap.getAttribute("aria-pressed") !== "true"
      wrap.setAttribute("aria-pressed", String(on))
      pre.style.whiteSpace = on ? "pre-wrap" : "pre"
    },
    { signal }
  )
  root.querySelector("[data-download]")!.addEventListener(
    "click",
    () => {
      const link = document.createElement("a")
      link.download = "route.ts"
      link.href = URL.createObjectURL(
        new Blob([snippet], { type: "text/plain" })
      )
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    },
    { signal }
  )
  return () => controller.abort()
}
const styles = /* CSS */ `
.code-demo.ui-code-block {
  max-width: 512px;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  border-radius: 18px;
  border: 0;
  font:
    14px/23px Geist,
    system-ui;
}
.code-demo figcaption {
  display: flex;
  align-items: center;
  justify-content: start;
  padding: 14px 12px 4px 16px;
  gap: 6px;
  border: none;
  font: inherit;
  font-weight: 500;
}
.code-demo figcaption div {
  display: flex;
  margin-inline-start: auto;
}
.code-demo button {
  min-width: 28px;
  height: 28px;
  padding: 4px;
  display: grid;
  place-items: center;
  cursor: pointer;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.code-demo button:is(:hover, [aria-pressed="true"]) {
  background: light-dark(#0001, #fff2);
}
.code-demo pre {
  padding: 0 0 11px;
  scrollbar-width: thin;
  font:
    14px/23px ui-monospace,
    monospace;
}
.code-demo code {
  font: inherit;
  overflow-wrap: anywhere;
}
.code-demo code > span {
  min-height: 23px;
  padding-inline: 16px;
}
.code-demo code > span:before {
  text-align: end;
  margin-inline-end: 12px;
}
.code-demo [data-highlight] {
  background: light-dark(#0000000c, #ffffff0c);
}
.code-demo [data-token="keyword"] {
  color: light-dark(#d73a49, #ff7b72);
}
.code-demo [data-token="call"] {
  color: light-dark(#6f42c1, #d2a8ff);
}
.code-demo [data-token="string"] {
  color: light-dark(#032f62, #a5d6ff);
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
      <CodeBlock data-numbered="" className="code-demo">
        <figcaption>
          <FileCodeIcon />
          app/api/chat/route.ts
          <div>
            <button
              type="button"
              aria-label="Wrap text"
              aria-pressed="false"
              data-wrap=""
            >
              <WrapTextIcon size="13" />
            </button>
            <button type="button" aria-label="Download file" data-download="">
              <DownloadIcon size="13" />
            </button>
            <button type="button" aria-label="Copy code" data-copy="">
              <CopyIcon size="13" />
            </button>
          </div>
        </figcaption>
        <pre>
          <code />
        </pre>
      </CodeBlock>
    </div>
  )
}
