import * as React from "react"

import { Message } from "./message"

const styles = /* CSS */ `
.conversation-demo {
  width: min(100%, 384px);
  display: grid;
  gap: 24px;
  padding-block: 48px;
}
.conversation-demo article {
  align-items: end;
}
.conversation-demo p {
  padding: 12px 14px;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  border-radius: 24px;
  margin: 0;
  width: fit-content;
}
.conversation-demo img {
  filter: grayscale(1);
}
.conversation-demo [data-align="end"] p {
  background: #1447e6;
  color: white;
}
`

export default function Example() {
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
    >
      <style>{styles}</style>
      <section className="conversation-demo">
        <Message align="end">
          <img src="./10.png" alt="You" />
          <div>
            <p>Deploying to prod real quick.</p>
          </div>
        </Message>
        <Message>
          <img src="./02.png" alt="Oliver" />
          <div>
            <p>It's 4:55 PM. On a Friday.</p>
          </div>
        </Message>
        <div>
          <Message align="end">
            <img src="./10.png" alt="You" />
            <div>
              <p>It's a one-line change.</p>
            </div>
          </Message>
          <footer
            style={{
              textAlign: "end",
              marginInlineEnd: "52px",
              fontSize: "12px",
              marginTop: "8px",
              color: "var(--muted-foreground,light-dark(#737373,#a1a1a1))",
            }}
          >
            Delivered
          </footer>
        </div>
        <div style={{ position: "relative" }}>
          <p style={{ marginInlineStart: "40px", marginBottom: "8px" }}>
            It's always a one-line change 😭.
          </p>
          <Message>
            <img src="./02.png" alt="Oliver" />
            <div>
              <p>Alright, let me take a look.</p>
            </div>
          </Message>
          <span
            style={{
              position: "absolute",
              background: "var(--muted,light-dark(#f5f5f5,#262626))",
              border: "2px solid var(--background,light-dark(white,#0a0a0a))",
              bottom: "-20px",
              insetInlineStart: "184px",
              fontSize: "12px",
              borderRadius: "20px",
              padding: "0 10px",
            }}
          >
            🔥
          </span>
        </div>
        <span
          style={{
            color: "var(--muted-foreground,light-dark(#737373,#a1a1a1))",
          }}
        >
          Oliver is typing...
        </span>
      </section>
    </div>
  )
}
