import * as React from "react"
import Link from "@/components/site-link"
import { useRouterState, useNavigate } from "@tanstack/react-router"
import { Input } from "@spanui/react/input"
import { comparisons } from "@spanui/navigation"
import { IconCheck } from "@tabler/icons-react"

import { StandalonePreview } from "./standalone-preview"

const colors = [
  ["Neutral", "#171717", "#e5e5e5"],
  ["Blue", "#2563eb", "#93c5fd"],
  ["Violet", "#7c3aed", "#c4b5fd"],
  ["Rose", "#be123c", "#fda4af"],
  ["Green", "#047857", "#6ee7b7"],
  ["Orange", "#c2410c", "#fdba74"],
]

function theme(name: string, index: number) {
  if (!index) return ""
  const [, light, dark] = colors[index]
  const selectors = ["", "-menu", "-panel"].map(
    (suffix) => ".ui-" + name + suffix
  )
  return (
    selectors.join(",\n") +
    " {\n" +
    [
      "  --primary: light-dark(" + light + ", " + dark + ");",
      "  --primary-foreground: light-dark(white, #0a0a0a);",
      "  --ring: var(--primary);",
      "  --chart-1: var(--primary);",
      "  --accent: color-mix(in srgb, var(--primary) 12%, transparent);",
      "  --muted: color-mix(in srgb, var(--primary) 10%, transparent);",
    ].join("\n") +
    "\n}\n"
  )
}

type Entry = { name: string; title: string }
export function StandaloneGallery({
  entries,
  framework,
}: {
  entries: Entry[]
  framework: "react" | "vue"
}) {
  const searchStr = useRouterState({
    select: (state) => (state.resolvedLocation ?? state.location).searchStr,
  })
  const navigate = useNavigate({ from: "/standalone/$framework/" })
  const [hydrated, setHydrated] = React.useState(false)
  React.useEffect(() => setHydrated(true), [])
  const search = new URLSearchParams(hydrated ? searchStr : "")
  const frameworks = ["react", "vue"]
  const [query, setQuery] = React.useState("")
  React.useEffect(() => {
    setQuery(new URLSearchParams(searchStr).get("q") ?? "")
  }, [searchStr])
  const color = Math.max(
    0,
    colors.findIndex(([label]) => label.toLowerCase() === search.get("color"))
  )
  const suffix = search.size ? "?" + search.toString() : ""
  function update(key: string, value: string) {
    const params = new URLSearchParams(window.location.search)
    if (value) params.set(key, value)
    else params.delete(key)
    void navigate({
      search: {
        q: params.get("q") || undefined,
        color: params.get("color") || undefined,
      },
      replace: true,
      resetScroll: false,
    })
  }
  const normalize = (value: string) =>
    value.toLowerCase().replace(/[-_\s]+/g, "")
  const filtered = entries.filter((item) =>
    normalize(item.title).includes(normalize(query))
  )
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            {framework === "vue" ? "Vue" : "React"} components without Tailwind
          </h1>
          <p className="text-muted-foreground">
            Copy any of {entries.length} components into your{" "}
            {framework === "vue" ? "Vue 3.5+" : "React 19"} app. Each file
            includes its own CSS.{" "}
            <Link
              href={"/standalone/" + framework + "/examples"}
              className="text-foreground underline underline-offset-4"
            >
              Browse examples
            </Link>
            {" · "}
            <Link
              href={comparisons[framework].href}
              className="text-foreground underline underline-offset-4"
            >
              Setup guide
            </Link>
          </p>
        </div>
        <nav
          aria-label="Framework"
          className="inline-flex items-center gap-1 rounded-xl bg-muted p-1 text-sm font-medium"
        >
          {frameworks.map((item) => (
            <Link
              key={item}
              href={"/standalone/" + item + suffix}
              aria-current={framework === item ? "page" : undefined}
              className="rounded-lg px-4 py-1 text-foreground/75 capitalize hover:text-foreground aria-[current=page]:bg-background aria-[current=page]:text-foreground aria-[current=page]:shadow-sm"
            >
              {item === "vue" ? "Vue" : "React"}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Input
          type="search"
          aria-label="Filter components"
          placeholder="Find a component…"
          style={{ maxWidth: "20rem" }}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            update("q", event.target.value)
          }}
        />
        <div
          role="group"
          aria-label="Component accent color"
          className="flex items-center gap-2"
        >
          <span className="mr-1 text-sm text-muted-foreground">
            {colors[color][0]}
          </span>
          {colors.map(([label, swatch], index) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={index === color}
              className="grid size-6 place-items-center rounded-full text-white ring-1 ring-foreground/10 aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 dark:ring-offset-background"
              style={{ background: swatch }}
              onClick={() => update("color", index ? label.toLowerCase() : "")}
            >
              {index === color && <IconCheck className="size-4" aria-hidden />}
            </button>
          ))}
        </div>
      </div>
      {color !== 0 && (
        <p className="mb-4 text-sm text-muted-foreground">
          Copy component includes the selected color. Documentation examples use
          neutral colors.
        </p>
      )}
      {!filtered.length && (
        <p role="status" className="py-16 text-center text-muted-foreground">
          No matching components.
        </p>
      )}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map(({ name, title }) => (
          <StandalonePreview
            key={framework + name}
            file={name + (framework === "vue" ? ".vue" : ".tsx")}
            name={name}
            framework={framework}
            heading={title}
            theme={theme(name, color)}
          />
        ))}
      </div>
    </>
  )
}
