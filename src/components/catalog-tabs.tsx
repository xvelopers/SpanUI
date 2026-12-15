import {
  adapterIds,
  frameworkIds,
  frameworks,
  type Framework,
} from "@spanui/frameworks"
import { SegmentedControl } from "@spanui/react/segmented-control"
import Link from "./site-link"

export function CatalogTabs({
  framework,
  suffix,
}: {
  framework: Framework
  suffix: string
}) {
  return (
    <SegmentedControl as="nav" aria-label="Framework">
      {(suffix.startsWith("/examples/") ? adapterIds : frameworkIds).map(
        (item) => (
          <Link
            key={item}
            href={"/standalone/" + item + suffix}
            aria-current={framework === item ? "page" : undefined}
          >
            {frameworks[item].label}
          </Link>
        )
      )}
    </SegmentedControl>
  )
}
