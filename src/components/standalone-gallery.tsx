import { frameworks, type Framework } from "@spanui/frameworks"
import { Inline } from "@/generated/layouts/inline"
import { Stack } from "@/generated/layouts/stack"
import { CatalogTabs } from "./catalog-tabs"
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
  framework: Framework
}) {
  const searchStr = useRouterState({
    select: (state) => (state.resolvedLocation ?? state.location).searchStr,
  })
  const navigate = useNavigate({ from: "/standalone/$framework/" })
  const [hydrated, setHydrated] = React.useState(false)
  React.useEffect(() => setHydrated(true), [])
  const search = new URLSearchParams(hydrated ? searchStr : "")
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
      <div className="catalog-heading">
        <Stack gap="sm">
          <h1 className="page-title">
            {frameworks[framework].label} components without Tailwind
          </h1>
          <p className="muted">
            {framework === "html" ? (
              <>
                Copy any of {entries.length} components into a plain HTML page.
                Each snippet includes its CSS and any JavaScript it needs.{" "}
                <Link href="/docs/installation#html" className="catalog-link">
                  Setup guide
                </Link>
              </>
            ) : (
              <>
                Copy any of {entries.length} components into your{" "}
                {frameworks[framework].label} {frameworks[framework].version}{" "}
                app. Each file includes its own CSS.{" "}
                <Link
                  href={"/standalone/" + framework + "/examples"}
                  className="catalog-link"
                >
                  Browse examples
                </Link>
                {" · "}
                <Link
                  href={comparisons[framework].href}
                  className="catalog-link"
                >
                  Setup guide
                </Link>
              </>
            )}
          </p>
        </Stack>
        <CatalogTabs framework={framework} suffix={suffix} />
      </div>
      <Inline gap="md" justify="between" className="catalog-filter">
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
          className="control-row"
        >
          <span className="palette-label">{colors[color][0]}</span>
          {colors.map(([label, swatch], index) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={index === color}
              className="palette-swatch"
              style={{ background: swatch }}
              onClick={() => update("color", index ? label.toLowerCase() : "")}
            >
              {index === color && (
                <IconCheck className="link-icon" aria-hidden />
              )}
            </button>
          ))}
        </div>
      </Inline>
      {color !== 0 && (
        <p className="palette-note">
          Copy component includes the selected color. Documentation examples use
          neutral colors.
        </p>
      )}
      {!filtered.length && (
        <p role="status" className="catalog-empty">
          No matching components.
        </p>
      )}
      <div className="catalog-grid">
        {filtered.map(({ name, title }) => (
          <StandalonePreview
            key={framework + name}
            file={name + "." + frameworks[framework].extension}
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
