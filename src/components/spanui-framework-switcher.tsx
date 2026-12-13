import { frameworkIds, frameworks } from "@spanui/frameworks"
import { Check, ChevronDown } from "lucide-react"
import { DropdownMenu } from "@spanui/react/dropdown-menu"
import { DropdownMenuItem } from "@spanui/react/dropdown-menu-item"
import { DropdownMenuTrigger } from "@spanui/react/dropdown-menu-trigger"
import { useFramework } from "./framework-provider"
import { SpanUILogo } from "./spanui-logo"
import Link from "./site-link"
import styles from "./spanui-framework-switcher.module.css"

export function FrameworkSwitcher() {
  const { framework, selectFramework } = useFramework()
  return (
    <div role="group" aria-label="SpanUI" className={styles.switcher}>
      <Link href="/" aria-label="SpanUI home" className="brand-link">
        <SpanUILogo />
      </Link>
      <DropdownMenu>
        <DropdownMenuTrigger
          variant="ghost"
          className={styles.trigger}
          aria-label={`Switch framework, currently ${frameworks[framework].label} for SpanUI`}
        >
          <span
            aria-hidden="true"
            data-framework={framework}
            className={styles.logo}
          />
          {frameworks[framework].label}
          <ChevronDown aria-hidden="true" />
        </DropdownMenuTrigger>
        {frameworkIds.map((id) => (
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
            {frameworks[id].label}
            {framework === id && (
              <Check aria-hidden="true" size={14} className="selected-mark" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenu>
    </div>
  )
}
