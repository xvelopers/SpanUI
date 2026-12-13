import { frameworks, type Framework } from "@spanui/frameworks"
import { IconTerminal2 } from "@tabler/icons-react"
import { CopyButton } from "./copy-button"

export const initCommand = "npx spanui@latest init"

export function addCommand(
  name: string,
  framework?: Framework,
  runner = "npx"
) {
  const command = `${runner} spanui@latest add ${name}`
  return framework ? `${command} -f ${framework}` : command
}

export function AddCommands({
  name,
  framework,
  runner = "npx",
}: {
  name: string
  framework: Framework
  runner?: string
}) {
  const command = addCommand(name, undefined, runner)
  const override = addCommand(name, framework, runner)
  return (
    <>
      <CliCommand key={command} command={command} />
      <details className="framework-override" data-not-typeset="">
        <summary>
          Override auto-detection ({frameworks[framework].label})
        </summary>
        <CliCommand key={override} command={override} />
      </details>
    </>
  )
}

export function CliCommand({ command }: { command: string }) {
  return (
    <div className="cli-command" data-not-typeset="">
      <IconTerminal2 size={16} aria-hidden="true" />
      <code>{command}</code>
      <CopyButton value={command} aria-label={"Copy " + command} />
    </div>
  )
}
