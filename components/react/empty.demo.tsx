import { FolderCodeIcon } from "./icons"
import * as React from "react"

import { Empty } from "./empty"
import { Button } from "./button"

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
      <Empty>
        <header>
          <FolderCodeIcon />
          <h3>No Projects Yet</h3>
          <p>
            You haven't created any projects yet.
            <br />
            Get started by creating your first project.
          </p>
        </header>
        <div
          style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          <Button>Create Project</Button>
          <Button variant="outline">Import Project</Button>
        </div>
        <a
          href="#learn-more"
          style={{
            textDecoration: "none",
            fontSize: "13px",
            fontWeight: "500",
            color: "var(--muted-foreground,light-dark(#737373,#a1a1a1))",
            padding: "4px",
          }}
        >
          Learn More  ↗
        </a>
      </Empty>
    </div>
  )
}
