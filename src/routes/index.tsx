import { createFileRoute } from "@tanstack/react-router"
import { pageHead } from "@/lib/head"
import Link from "@/components/site-link"
import { components } from "@spanui/navigation"
import { IconArrowRight } from "@tabler/icons-react"

import { StandalonePreview } from "@/components/standalone-preview"

export const Route = createFileRoute("/")({
  head: () => pageHead("/"),
  component: Home,
})
const picks = ["select", "calendar", "switch", "tabs", "input-otp", "chart"]
function Home() {
  return (
    <div className="container-wrapper flex-1">
      <div className="container py-12 md:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            SpanUI for React and Vue
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-balance text-muted-foreground">
            Copy any of {components.length} components into your project. Each
            file includes its own styles and behavior, with no extra packages to
            install.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-sm font-medium">
            <Link
              href="/standalone/react"
              className="rounded-lg bg-primary px-4 py-2 text-primary-foreground"
            >
              Browse React
            </Link>
            <Link
              href="/standalone/vue"
              className="rounded-lg border px-4 py-2 hover:bg-muted"
            >
              Browse Vue
            </Link>
            <Link
              href="/docs"
              className="inline-flex items-center gap-1 px-2 py-2 hover:underline"
            >
              Read the docs <IconArrowRight className="size-4" />
            </Link>
          </div>
        </div>
        <div className="mt-14 mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-medium tracking-tight">
            Try a component
          </h2>
          <Link
            href="/standalone/react/examples"
            className="inline-flex items-center gap-1 text-sm hover:underline"
          >
            All examples <IconArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {picks.map((name) => (
            <StandalonePreview
              key={name}
              name={name}
              framework="react"
              file={name + ".tsx"}
              heading={components.find((item) => item.name === name)?.title}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
