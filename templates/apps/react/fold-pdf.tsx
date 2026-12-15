import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { workspace } from "./widgets"

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(workspace.snapshot)
  useLayoutEffect(() => workspace.connect(root.current!, setPage), [])
  const settings = page.route === "settings"
  const screen = settings
    ? "settings"
    : page.route === "new"
      ? "new"
      : page.tool
        ? "tool"
        : page.document
          ? "document"
          : "welcome"

  return (
    <div
      ref={root}
      className="pl-shell workspace"
      data-theme={page.theme}
      style={page.colors as CSSProperties}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => workspace.drop(e.nativeEvent)}
    >
      <span-widget name="rail" />
      <span-widget name="titlebar" />
      <div className="body">
        <section
          className="pl-dashboard-layout surface"
          data-shell-inset=""
          data-scroll="content"
          inert={page.overlay}
        >
          {!page.editing && (
            <header className="row strip">
              {page.heading ? (
                <>
                  <button
                    className="ui-button"
                    data-size="icon-sm"
                    data-variant="ghost"
                    aria-label={
                      settings ? "Back from settings" : "Back to start"
                    }
                    onClick={workspace.back}
                  >
                    <span-widget name="back" />
                  </button>
                  <strong className="truncate">{page.heading}</strong>
                </>
              ) : (
                <button
                  className="ui-button"
                  data-size="icon-sm"
                  data-variant="ghost"
                  aria-label="Open a PDF"
                  onClick={workspace.open}
                >
                  <span-widget name="plus" />
                </button>
              )}
              {page.resume && (
                <button
                  className="ui-button resume"
                  data-variant="outline"
                  data-size="sm"
                  onClick={workspace.resume}
                >
                  Resume draft
                </button>
              )}
            </header>
          )}
          <main className="pl-page-content" data-flush="true" key={page.route}>
            <span-widget name={screen} />
          </main>
        </section>
        {page.overlay && (
          <button
            className="scrim"
            aria-label="Close panel"
            onClick={workspace.hide}
          />
        )}
        {page.discover && <span-widget name="discover" />}
      </div>
      <input
        id="picker"
        hidden
        type="file"
        multiple
        onChange={(e) => workspace.picked(e.nativeEvent)}
      />
      <input
        id="folder"
        hidden
        type="file"
        multiple
        onChange={(e) => workspace.picked(e.nativeEvent)}
      />
      <span-widget name={page.dialog} />
    </div>
  )
}
