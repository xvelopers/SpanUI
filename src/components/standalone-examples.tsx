import * as React from "react"
import Link from "@/components/site-link"
import { blocksPath } from "@pureui/navigation"
import { Input } from "@pureui/react/input"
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
  framework: string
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
      <Link
        href={"/standalone/" + framework}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <IconArrowLeft className="size-4" />
        Standalone components
      </Link>
      <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Component examples
          </h1>
          <p className="mt-2 text-muted-foreground">
            Try a component and copy its source. For complete pages,{" "}
            <Link
              href={blocksPath(framework)}
              className="underline underline-offset-4"
            >
              browse Blocks
            </Link>
            .
          </p>
        </div>
        <nav
          aria-label="Framework"
          className="inline-flex items-center gap-1 rounded-xl bg-muted p-1 text-sm font-medium"
        >
          {["react", "vue"].map((f) => (
            <Link
              key={f}
              href={"/standalone/" + f + "/examples"}
              aria-current={f === framework ? "page" : undefined}
              className="rounded-lg px-4 py-1 text-foreground/75 hover:text-foreground aria-[current=page]:bg-background aria-[current=page]:text-foreground aria-[current=page]:shadow-sm"
            >
              {f === "vue" ? "Vue" : "React"}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <Input
          type="search"
          aria-label="Search examples"
          placeholder="Find an example…"
          style={{ maxWidth: "22rem" }}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <span role="status" className="text-sm text-muted-foreground">
          {count} {count === 1 ? "example" : "examples"} in {filtered.length}{" "}
          {filtered.length === 1 ? "component" : "components"}
        </span>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map(({ name, title, examples }) => {
          const href = "/docs/components/" + framework + "/" + name
          return (
            <section key={name} className="rounded-2xl border p-5">
              <h2 className="mb-3">
                <Link
                  href={href}
                  className="inline-flex items-center gap-1 font-medium hover:underline"
                >
                  {title}
                  <IconArrowUpRight className="size-4 text-muted-foreground" />
                </Link>
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {examples.map((example) => (
                  <a
                    key={example.hash}
                    href={href + example.hash}
                    className="rounded-md bg-muted px-2.5 py-1 text-sm text-muted-foreground transition-colors hover:bg-foreground hover:text-background"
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
        <button className="text-sm underline" onClick={() => setQuery("")}>
          Clear search
        </button>
      )}
    </>
  )
}
