import Link from "@/components/site-link"
import { useNavigate } from "@tanstack/react-router"
import { frameworkPath } from "@spanui/navigation"
import { DropdownMenu } from "@spanui/react/dropdown-menu"
import { DropdownMenuContent } from "@spanui/react/dropdown-menu-content"
import { DropdownMenuItem } from "@spanui/react/dropdown-menu-item"
import { DropdownMenuLabel } from "@spanui/react/dropdown-menu-label"
import { DropdownMenuTrigger } from "@spanui/react/dropdown-menu-trigger"
import { Check, ChevronsUpDown } from "lucide-react"

import styles from "./spanui-framework-switcher.module.css"

const frameworks = [
  {
    id: "react",
    name: "React",
    description: "Components and hooks",
  },
  {
    id: "vue",
    name: "Vue",
    description: "Components and composables",
  },
] as const

export function FrameworkSwitcher({
  path,
  framework,
}: {
  path: string
  framework: "react" | "vue"
}) {
  const navigate = useNavigate()
  const current = frameworks.find(({ id }) => id === framework)!
  return (
    <div
      role="group"
      aria-label="SpanUI"
      data-align="end"
      className={`${styles.switcher} shrink-0 rounded-xl hover:bg-muted/60 has-[[aria-expanded=true]]:bg-muted/60 lg:w-(--sidebar-width) lg:ps-2`}
    >
      <Link
        href="/"
        aria-label="SpanUI home"
        title="SpanUI home"
        className="grid size-11 place-items-center rounded-lg hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <svg aria-hidden="true" viewBox="0 0 32 32" width="34" height="34">
          <rect width="32" height="32" fill="currentColor" rx="8" />
          <path
            d="M22 8H14a4 4 0 0 0 0 8h4a4 4 0 0 1 0 8h-8"
            stroke="var(--background)"
            fill="none"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
      <DropdownMenu>
        <DropdownMenuTrigger
          variant="ghost"
          className={styles.trigger}
          aria-label={`Switch framework, currently ${current.name} for SpanUI`}
        >
          <span className="flex min-w-14 flex-col items-start">
            <span className="text-base leading-5 font-semibold tracking-tight">
              SpanUI
            </span>
            <span className="text-xs leading-4 text-muted-foreground">
              {current.name}
            </span>
          </span>
          <span
            aria-hidden="true"
            data-framework={framework}
            className={`${styles.logo} ms-auto size-5`}
          />
          <ChevronsUpDown
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Framework</DropdownMenuLabel>
          {frameworks.map(({ id, name, description }) => (
            <DropdownMenuItem
              key={id}
              aria-current={id === framework || undefined}
              onClick={() => {
                if (id === framework) return
                const href = frameworkPath(path, id)
                void navigate({ to: href, search: true, hash: true })
              }}
            >
              <span
                aria-hidden="true"
                data-framework={id}
                className={styles.logo}
              />
              <span className="flex-1 text-start text-sm font-medium">
                SpanUI {name}
                <small className="block text-xs font-normal text-muted-foreground">
                  {description}
                </small>
              </span>
              {framework === id && <Check aria-hidden="true" size={16} />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
