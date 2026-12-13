import { apiPath } from "@pureui/navigation"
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
    <nav aria-label="Framework" className="flex gap-6 border-b">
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
          className="-mb-px border-b-2 border-transparent pb-2 text-sm font-medium text-muted-foreground hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground"
        >
          {name === "react" ? "React" : "Vue"}
        </Link>
      ))}
    </nav>
  )
}
