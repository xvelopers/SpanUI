import { SegmentedControl } from "@spanui/react/segmented-control"
import Link from "./site-link"

export function CatalogTabs({
  framework,
  suffix,
}: {
  framework: string
  suffix: string
}) {
  return (
    <SegmentedControl as="nav" aria-label="Framework">
      {(["react", "vue"] as const).map((item) => (
        <Link
          key={item}
          href={"/standalone/" + item + suffix}
          aria-current={framework === item ? "page" : undefined}
        >
          {item === "vue" ? "Vue" : "React"}
        </Link>
      ))}
    </SegmentedControl>
  )
}
