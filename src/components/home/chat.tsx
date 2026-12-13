import { useState } from "react"
import {
  IconArrowUp,
  IconMessageCircle,
  IconPlus,
  IconRefresh,
} from "@tabler/icons-react"
import { Card } from "@spanui/react/card"
import { CardHeader } from "@spanui/react/card-header"
import { CardTitle } from "@spanui/react/card-title"
import { CardAction } from "@spanui/react/card-action"
import { CardDescription } from "@spanui/react/card-description"
import { Button } from "@spanui/react/button"
import { Textarea } from "@spanui/react/textarea"
import { MessageScroller } from "@spanui/react/message-scroller"

const prompt =
  "I'm building a chat for our app and the scroll behavior is driving me nuts. Every new message jumps to the bottom."
export function Chat() {
  const [messages, setMessages] = useState<string[]>([])
  const [draft, setDraft] = useState(prompt)
  const [file, setFile] = useState("")
  function send() {
    if (!draft.trim() && !file) return
    setMessages((old) => [
      ...old,
      [draft.trim(), file].filter(Boolean).join(" · "),
    ])
    setDraft("")
    setFile("")
  }
  return (
    <Card className="chat">
      <CardHeader>
        <CardTitle>New Chat</CardTitle>
        <CardDescription>How can I help you today?</CardDescription>
        <CardAction>
          <Button
            aria-label="Reset chat"
            variant="outline"
            size="icon"
            onClick={() => {
              setMessages([])
              setDraft(prompt)
              setFile("")
            }}
          >
            <IconRefresh size={16} />
          </Button>
        </CardAction>
      </CardHeader>
      <MessageScroller aria-label="Demo conversation">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <div className="rounded-xl bg-muted p-2.5">
              <IconMessageCircle strokeDasharray="3 3" size={20} />
            </div>
            <strong className="mt-1 text-lg font-medium">
              Morning, SpanUI!
            </strong>
            <p className="max-w-40 leading-6 text-muted-foreground">
              What are we working on today? Press send to start a new
              conversation.
            </p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div key={index} className="mb-3 grid gap-3 wrap-anywhere">
              <div className="ml-4 rounded-2xl bg-muted p-3">{message}</div>
              <p>
                {index === 0
                  ? "Try the Message Scroller. Scroll up to read older messages, then send another one to see how it handles your position."
                  : "This is a local chat preview. You can try another message or reset the conversation."}
              </p>
            </div>
          ))
        )}
      </MessageScroller>
      <div>
        <form
          className="rounded-[20px] bg-foreground/5 p-2.5"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <Textarea
            rows={2}
            aria-label="Chat message"
            value={draft}
            placeholder="Send a message…"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault()
                send()
              }
            }}
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <label className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border bg-background focus-within:ring-2">
              <IconPlus size={16} />
              <input
                aria-label="Attach file to preview"
                type="file"
                className="sr-only"
                onChange={(e) => {
                  setFile(e.currentTarget.files?.[0]?.name || "")
                  e.currentTarget.value = ""
                }}
              />
            </label>
            <span className="truncate text-xs">{file}</span>
            <Button
              size="icon"
              type="submit"
              aria-label="Send message"
              disabled={!draft.trim() && !file}
            >
              <IconArrowUp size={16} />
            </Button>
          </div>
        </form>
      </div>
    </Card>
  )
}
