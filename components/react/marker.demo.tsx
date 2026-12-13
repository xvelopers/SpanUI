import { GitBranchIcon, LoaderCircleIcon, SearchIcon } from "./icons"
import * as React from "react"

import { Marker } from "./marker"

const styles = /* CSS */ `
.thinking-icon {
  display: flex;
}
@media (prefers-reduced-motion: no-preference) {
  .thinking-icon {
    animation: thinking-turn 1s linear infinite;
  }
  @keyframes thinking-turn {
    to {
      transform: rotate(360deg);
    }
  }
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
      <div
        style={{
          width: "min(100%,384px)",
          display: "grid",
          gap: "32px",
          paddingBlock: "48px",
        }}
      >
        <Marker>
          <GitBranchIcon />
          Switched to a new branch
        </Marker>
        <Marker>
          <span className="thinking-icon">
            <LoaderCircleIcon />
          </span>
          Thinking...
        </Marker>
        <Marker variant="separator">Conversation compacted</Marker>
        <Marker>
          <SearchIcon />
          Explored 4 files
        </Marker>
      </div>
    </div>
  )
}
