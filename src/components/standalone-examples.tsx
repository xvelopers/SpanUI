import { isAdapter, type Framework } from "@spanui/frameworks"
import { Inline } from "@/generated/layouts/inline"
import { CatalogTabs } from "./catalog-tabs"
import { Button } from "@spanui/react/button"
import * as React from "react"
import Link from "@/components/site-link"
import { blocksPath } from "@spanui/navigation"
import { Input } from "@spanui/react/input"
import { IconArrowLeft, IconArrowUpRight } from "@tabler/icons-react"

type Group = {
  name: string
  title: string
  examples: { title: string; hash: string }[]
}

export function StandaloneExamples({
  framework,
  entries,
}: {
  framework: Framework
  entries: Group[]
}) {
  const [query, setQuery] = React.useState("")
  const terms = query
    .trim()
    .toLowerCase()
    .split(/[\s-]+/)
  const filtered = entries
    .map((group) => ({
      ...group,
      examples: group.examples.filter((example) => {
        const label = (
          group.title +
          " " +
          group.name.replaceAll("-", "") +
          " " +
          example.title +
          " " +
          example.hash.replace("#example-", "")
        ).toLowerCase()
        return terms.every((term) => label.includes(term))
      }),
    }))
    .filter((group) => group.examples.length)
  const count = filtered.reduce((sum, g) => sum + g.examples.length, 0)
  return (
    <>
      <Link href={"/standalone/" + framework} className="back-link">
        <IconArrowLeft className="link-icon" />
        Standalone components
      </Link>
      <div className="examples-heading">
        <div>
          <h1 className="page-title">Component examples</h1>
          <p className="catalog-lead">
            Try a component and copy its source.
            {isAdapter(framework) && (
              <>
                {" "}
                For complete pages,{" "}
                <Link href={blocksPath(framework)} className="inline-link">
                  browse Blocks
                </Link>
                .
              </>
            )}
          </p>
        </div>
        <CatalogTabs framework={framework} suffix="/examples" />
      </div>
      <Inline gap="md" className="examples-filter">
        <Input
          type="search"
          aria-label="Search examples"
          placeholder="Find an example…"
          style={{ maxWidth: "22rem" }}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <span role="status" className="caption">
          {count} {count === 1 ? "example" : "examples"} in {filtered.length}{" "}
          {filtered.length === 1 ? "component" : "components"}
        </span>
      </Inline>
      <div className="example-grid">
        {filtered.map(({ name, title, examples }) => {
          const href = "/docs/components/" + framework + "/" + name
          return (
            <section key={name} className="example-group">
              <h2 className="group-title">
                <Link href={href} className="group-link">
                  {title}
                  <IconArrowUpRight className="link-arrow" />
                </Link>
              </h2>
              <div className="example-links">
                {examples.map((example) => (
                  <a
                    key={example.hash}
                    href={href + example.hash}
                    className="example-link"
                  >
                    {example.title}
                  </a>
                ))}
              </div>
            </section>
          )
        })}
      </div>
      {!filtered.length && (
        <Button variant="link" onClick={() => setQuery("")}>
          Clear search
        </Button>
      )}
    </>
  )
}
