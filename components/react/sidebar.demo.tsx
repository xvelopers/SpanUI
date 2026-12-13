import {
  BookOpenIcon,
  BotIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  GalleryVerticalEndIcon,
  PanelLeftIcon,
  SlidersHorizontalIcon,
  SquareTerminalIcon,
} from "./icons"
import * as React from "react"

import { Sidebar } from "./sidebar"

const styles = /* CSS */ `
.workspace-demo {
  height: 400px;
  position: relative;
  max-width: calc(100% - 44px);
}
.workspace-demo [data-trigger] {
  position: absolute;
  inset-inline-start: calc(100% + 10px);
  top: 16px;
  cursor: pointer;
}
.workspace-demo header,
.workspace-demo footer {
  padding: 8px;
  line-height: 16px;
}
.workspace-demo small {
  display: block;
  font-weight: 400;
  font-size: 12px;
}
.workspace-demo i {
  border-radius: 10px;
  background: var(--primary, light-dark(#171717, white));
  color: var(--primary-foreground, light-dark(white, black));
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
}
.workspace-demo header span:last-child,
.workspace-demo footer span:last-child {
  margin-inline-start: auto;
}
.workspace-demo nav {
  display: block;
  overflow: auto;
  scrollbar-width: thin;
  padding-block: 14px 0;
}
.workspace-demo nav > span {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 12px;
  padding: 8px;
  line-height: 32px;
}
.workspace-demo summary {
  height: 32px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 8px;
  list-style: none;
  border-radius: 8px;
  cursor: pointer;
}
.workspace-demo summary:hover {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.workspace-demo summary svg:last-child {
  margin-inline-start: auto;
}
.workspace-demo details div {
  border-inline-start: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  margin-inline-start: 15px;
  padding-inline-start: 8px;
}
.workspace-demo[data-collapsed="true"]
  :is(summary svg:last-child, details div) {
  display: none;
}
.workspace-demo[data-collapsed="true"] :is(header, footer) {
  padding: 8px 0;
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
      <div style={{ width: "100%", height: "100%", display: "flex" }}>
        <Sidebar collapsible="icon" className="workspace-demo">
          <button data-trigger="" type="button" aria-label="Toggle sidebar">
            <PanelLeftIcon />
          </button>
          <header>
            <i>
              <GalleryVerticalEndIcon />
            </i>
            <span>
              Acme Inc<small>Enterprise</small>
            </span>
            <span>
              <ChevronsUpDownIcon />
            </span>
          </header>
          <nav>
            <span>Platform</span>
            <details open>
              <summary aria-label="Playground">
                <SquareTerminalIcon />
                <span>Playground</span>
                <ChevronRightIcon />
              </summary>
              <div>
                <a href="#history">History</a>
                <a href="#starred">Starred</a>
                <a href="#settings">Settings</a>
              </div>
            </details>
            <details>
              <summary aria-label="Models">
                <BotIcon />
                <span>Models</span>
                <ChevronRightIcon />
              </summary>
              <div>
                <a href="#gpt">GPT</a>
                <a href="#claude">Claude</a>
              </div>
            </details>
            <details>
              <summary aria-label="Documentation">
                <BookOpenIcon />
                <span>Documentation</span>
                <ChevronRightIcon />
              </summary>
              <div>
                <a href="#introduction">Introduction</a>
                <a href="#tutorials">Tutorials</a>
              </div>
            </details>
            <details>
              <summary aria-label="Settings">
                <SlidersHorizontalIcon />
                <span>Settings</span>
                <ChevronRightIcon />
              </summary>
              <div>
                <a href="#general">General</a>
                <a href="#team">Team</a>
              </div>
            </details>
          </nav>
          <footer>
            <img
              width="32"
              height="32"
              style={{ borderRadius: "50%" }}
              alt=""
              src="./owner.jpeg"
            />
            <span>
              Alex<small>m@example.com</small>
            </span>
            <span>
              <ChevronsUpDownIcon />
            </span>
          </footer>
        </Sidebar>
      </div>
    </div>
  )
}
