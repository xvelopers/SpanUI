import { Check, ChevronDown } from "lucide-react"
import { DropdownMenu } from "@spanui/react/dropdown-menu"
import { DropdownMenuItem } from "@spanui/react/dropdown-menu-item"
import { DropdownMenuTrigger } from "@spanui/react/dropdown-menu-trigger"
import { useFramework } from "./framework-provider"
import Link from "./site-link"
import styles from "./spanui-framework-switcher.module.css"

const names = { react: "React", vue: "Vue" } as const

export function FrameworkSwitcher() {
  const { framework, selectFramework } = useFramework()
  return (
    <div role="group" aria-label="SpanUI" className={styles.switcher}>
      <Link
        href="/"
        aria-label="SpanUI home"
        className="rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-muted"
      >
        SpanUI
      </Link>
      <DropdownMenu>
        <DropdownMenuTrigger
          variant="ghost"
          className={styles.trigger}
          aria-label={`Switch framework, currently ${names[framework]} for SpanUI`}
        >
          <span
            aria-hidden="true"
            data-framework={framework}
            className={styles.logo}
          />
          {names[framework]}
          <ChevronDown aria-hidden="true" />
        </DropdownMenuTrigger>
        {(["react", "vue"] as const).map((id) => (
          <DropdownMenuItem
            key={id}
            aria-current={id === framework || undefined}
            onClick={() => selectFramework(id)}
          >
            <span
              aria-hidden="true"
              data-framework={id}
              className={styles.logo}
            />
            {names[id]}
            {framework === id && (
              <Check aria-hidden="true" size={14} className="ms-auto" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenu>
    </div>
  )
}
