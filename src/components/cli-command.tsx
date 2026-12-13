import type { Framework } from "@spanui/frameworks"
import { IconTerminal2 } from "@tabler/icons-react"
import { CopyButton } from "./copy-button"

export const initCommand = "npx spanui@latest init"

export function addCommand(name: string, framework: Framework) {
  return `npx spanui@latest add ${name} --framework ${framework}`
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
