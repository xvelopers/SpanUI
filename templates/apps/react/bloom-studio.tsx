import { useLayoutEffect, useRef, useState } from "react"
import { studio } from "./widgets"

const screens: Record<string, string> = {
  Dashboard: "dashboard",
  Projects: "projects",
  Teams: "teams",
  Search: "search",
  Calendar: "calendar",
  "Studio guide": "guide",
}

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(studio.snapshot)
  useLayoutEffect(() => studio.connect(root.current!, setPage), [])
  const screen = page.detail ? "detail" : (screens[page.title] ?? "records")

  return (
    <div ref={root} className="pl-shell">
      <span-widget name="sidebar" />
      <section
        className="pl-dashboard-layout"
        data-shell-inset=""
        data-scroll="content"
      >
        <header className="pl-page-header">
          <button
            className="ui-button"
            data-variant="ghost"
            data-size="icon-sm"
            data-shell-toggle=""
            aria-label="Toggle sidebar"
          >
            <span-widget name="toggle" />
          </button>
          <div
            id="trail"
            className="row grow"
            data-page-title=""
            hidden={!page.detail}
          />
          {!page.detail && <h1 className="grow">{page.title}</h1>}
          {page.title === "Dashboard" && (
            <>
              <button
                className="ui-button jump"
                data-variant="outline"
                aria-label="Search or jump to"
                onClick={studio.search}
              >
                <span-widget name="searchIcon" />
                <span>Search or jump to...</span>
                <kbd className="ui-kbd">⌘ K</kbd>
              </button>
              <button
                className="ui-button inbox"
                data-variant="outline"
                data-size="icon-lg"
                aria-label="Tasks"
                onClick={studio.tasks}
              >
                <span-widget name="tasksIcon" />
                <span className="ui-badge" data-variant="destructive">
                  {page.tasks}
                </span>
              </button>
            </>
          )}
        </header>
        <main
          key={page.route}
          className={
            "pl-page-content workspace" + (page.detail ? " project-view" : "")
          }
          data-flush={page.split}
        >
          <span-widget name={screen} />
        </main>
      </section>
      <span-widget name="dialogs" />
    </div>
  )
}
