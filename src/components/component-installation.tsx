import { useEffect, useId, useState, type ReactNode } from "react"
import { Tabs } from "@spanui/react/tabs"
import { SegmentedControl } from "@spanui/react/segmented-control"
import { frameworks, type Framework } from "@spanui/frameworks"
import { uiFile, splitFile } from "@spanui/layouts"
import { AddCommands } from "./cli-command"

const runners = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bunx",
}
type Manager = keyof typeof runners
const managers = Object.keys(runners) as Manager[]
const preference = "spanui:package-manager"

function InstallCommand({
  name,
  framework,
}: {
  name: string
  framework: Framework
}) {
  const group = useId()
  const [manager, setManager] = useState<Manager>("npm")
  useEffect(() => {
    try {
      const saved = localStorage.getItem(preference)
      const match = managers.find((id) => id === saved)
      if (match) setManager(match)
    } catch {
      // The command still works when browser storage is disabled.
    }
  }, [])

  function choose(id: Manager) {
    setManager(id)
    try {
      localStorage.setItem(preference, id)
    } catch {
      // Keep the selection for this page.
    }
  }

  return (
    <div className="install-command" data-not-typeset="">
      <SegmentedControl aria-label="Package manager" size="sm">
        {managers.map((id) => (
          <label key={id}>
            <input
              type="radio"
              name={group}
              checked={manager === id}
              onChange={() => choose(id)}
            />
            {id}
          </label>
        ))}
      </SegmentedControl>
      <AddCommands
        name={name}
        framework={framework}
        runner={runners[manager]}
      />
    </div>
  )
}

export function ComponentInstallation({
  name,
  framework,
  children,
  layout = false,
}: {
  name: string
  framework: Framework
  children: ReactNode
  layout?: boolean
}) {
  const html = framework === "html"
  const file =
    (html ? "ui/" : "src/components/ui/") +
    (layout ? uiFile(name) : name) +
    "." +
    frameworks[framework].extension
  return (
    <>
      <h2 id="installation">Installation</h2>
      <Tabs className="component-install" data-variant="line">
        <div role="tablist" aria-label="Installation method">
          <button type="button" role="tab" aria-selected="true">
            Command
          </button>
          <button type="button" role="tab" aria-selected="false" tabIndex={-1}>
            Manual
          </button>
        </div>
        <div role="tabpanel">
          <InstallCommand
            name={layout ? "layout/" + name : name}
            framework={framework}
          />
          <p>
            {html ? (
              <>
                Run this in your project folder. Paste the contents of{" "}
                <code>{file}</code> into the <code>&lt;body&gt;</code> of your
                page.
              </>
            ) : (
              <>
                Run this in your project folder. By default, SpanUI creates{" "}
                <code>{file}</code>.
                {layout && (
                  <>
                    {" "}
                    With <code>init --split</code>, the file goes in{" "}
                    <code>
                      src/ui/{splitFile(name)}.{frameworks[framework].extension}
                    </code>
                    .
                  </>
                )}
              </>
            )}
          </p>
        </div>
        <div role="tabpanel" hidden>
          {children}
        </div>
      </Tabs>
    </>
  )
}
