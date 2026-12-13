import {
  adapterIds,
  frameworkIds,
  frameworks,
  type Framework,
} from "@spanui/frameworks"
import { apiPath } from "@spanui/navigation"
import Link from "@/components/site-link"

export function DocsBaseSwitcher({
  base,
  component,
  section = "components",
}: {
  base: Framework
  component: string
  section?: "forms" | "components" | "api" | "layouts"
}) {
  return (
    <nav aria-label="Framework" className="framework-tabs">
      {(section === "components" ? frameworkIds : adapterIds).map((name) => (
        <Link
          key={name}
          href={
            section === "api"
              ? apiPath(name, component)
              : "/docs/" +
                section +
                "/" +
                name +
                (component ? "/" + component : "")
          }
          aria-current={base === name ? "page" : undefined}
          className="framework-tab"
        >
          {frameworks[name].label}
        </Link>
      ))}
    </nav>
  )
}
