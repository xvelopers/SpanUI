"use client"

import { ArrowUpIcon, MicIcon, RotateCcwIcon } from "./icons"

import * as React from "react"

import { MessageScroller } from "./message-scroller"

function mount(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  const questions = [
    "I'm building a chat for our app and the scroll behavior is driving me nuts. Every time the AI responds, I lose my place.",
    "Can we make it follow new messages only when I’m at the bottom?",
    "What about loading earlier messages?",
  ]
  const replies = [
    "Track whether the reader is near the bottom before adding each message. If they’ve scrolled up, leave the current reading position alone.",
    "Yes. Use the scroll event to keep that state up to date. The message scroller here already does this for you.",
    "When adding messages at the top, measure the change in scroll height and adjust the reading position by that amount.",
  ]
  const log = root.querySelector<HTMLElement>("[role=log]")!
  const greeting = log.querySelector<HTMLElement>(".greeting")!
  const prompt = root.querySelector<HTMLElement>(".composer p")!
  const send = root.querySelector<HTMLButtonElement>("[data-send]")!
  let index = 0
  send.addEventListener(
    "click",
    () => {
      greeting.hidden = true
      const question = document.createElement("p"),
        reply = document.createElement("p")
      question.className = "outgoing"
      question.textContent = questions[index]
      reply.textContent = replies[index++]
      log.append(question, reply)
      prompt.textContent = questions[index] ?? "Start a new chat to replay."
      send.disabled = index >= questions.length
    },
    { signal }
  )
  root.querySelector("[data-reset]")!.addEventListener(
    "click",
    () => {
      index = 0
      send.disabled = false
      prompt.textContent = questions[0]
      greeting.hidden = false
      log.replaceChildren(greeting)
    },
    { signal }
  )
  return () => controller.abort()
}
const styles = /* CSS */ `
.chat-demo {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(384px, 100%);
  height: 560px;
  border-radius: 24px;
  background: var(--card, light-dark(white, #171717));
  box-shadow:
    0 1px 3px #0002,
    0 0 0 1px var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.chat-demo header {
  display: flex;
  align-items: start;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
}
.chat-demo strong {
  font-weight: 500;
  line-height: 24px;
  font-size: 16px;
}
.chat-demo header p,
.chat-demo .greeting p {
  margin: 4px 0 0;
  line-height: 22px;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.chat-demo button {
  font: inherit;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: 8px;
  color: inherit;
  background: var(--background, light-dark(white, #0a0a0a));
  padding: 0 10px;
  height: 32px;
  cursor: pointer;
  box-sizing: border-box;
  border-radius: 50%;
  padding: 0;
  width: 32px;
}
.chat-demo [data-send] {
  background: #1447e6;
  color: white;
}
.chat-demo button:disabled {
  opacity: 0.55;
  cursor: default;
}
.chat-demo [role="log"] {
  height: auto;
  flex: 1;
  padding: 20px;
}
.chat-demo .greeting:not([hidden]) {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  max-width: 244px;
  height: 100%;
  margin: auto;
  gap: 6px;
}
.chat-demo .greeting strong {
  font-size: 18px;
  letter-spacing: -0.03em;
}
.chat-demo .greeting span {
  padding: 12px;
  display: grid;
  place-items: center;
  margin-bottom: 12px;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  border-radius: 12px;
}
.chat-demo .composer,
.chat-demo .outgoing {
  border-radius: 18px;
  background: var(--muted, light-dark(#f1f1f1, #262626));
  padding: 10px;
}
.chat-demo .composer {
  margin: 0 20px 20px;
}
.chat-demo .composer p {
  margin: 0 4px 10px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.chat-demo .composer > div {
  display: flex;
  justify-content: space-between;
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
      <section className="chat-demo">
        <header>
          <div>
            <strong>New Chat</strong>
            <p>How can I help you today?</p>
          </div>
          <button type="button" aria-label="Reset chat" data-reset="">
            <RotateCcwIcon />
          </button>
        </header>
        <MessageScroller aria-label="Conversation">
          <div className="greeting">
            <span>
              <MicIcon />
            </span>
            <strong>Morning, Alex!</strong>
            <p>
              What are we working on today? Press send to start a new
              conversation.
            </p>
          </div>
        </MessageScroller>
        <div className="composer">
          <p>
            I'm building a chat for our app and the scroll behavior is driving
            me nuts. Every time the AI responds, I lose my place.
          </p>
          <div>
            <button type="button" disabled aria-label="Attach file">
              ＋
            </button>
            <button type="button" data-send="" aria-label="Send message">
              <ArrowUpIcon />
            </button>
          </div>
        </div>
      </section>
      <small
        style={{
          fontSize: "12px",
          color: "var(--muted-foreground,light-dark(#737373,#a1a1a1))",
        }}
      >
        Demo is read only. Press send to send messages.
      </small>
    </div>
  )
}
