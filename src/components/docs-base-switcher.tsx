import { apiPath } from "@spanui/navigation"
import Link from "@/components/site-link"

export function DocsBaseSwitcher({
  base,
  component,
  section = "components",
}: {
  base: string
  component: string
  section?: "forms" | "components" | "api" | "layouts"
}) {
  return (
    <nav aria-label="Framework" className="framework-tabs">
      {["react", "vue"].map((name) => (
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
          {name === "react" ? "React" : "Vue"}
        </Link>
      ))}
    </nav>
  )
}
