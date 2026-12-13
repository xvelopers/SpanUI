import { createFileRoute, notFound } from "@tanstack/react-router"
import { pageHead } from "@/lib/head"
import { frameworkOfParam } from "@/lib/framework"
import Link from "@/components/site-link"

import { blockCategory, blocksPath } from "@pureui/navigation"
import { IconArrowLeft } from "@tabler/icons-react"

import { StandaloneExample } from "@/components/standalone-preview"
import { readPageExamples } from "@/components/standalone-source"

export const Route = createFileRoute("/standalone/$framework/examples/$page")({
  loader: async ({ params }) => {
    const framework = frameworkOfParam(params.framework)
    const page = params.page
    const record = (await readPageExamples(framework)).find(
      (item) => item.name === page
    )
    if (!record) throw notFound()
    return { framework, page, record }
  },
  head: ({ params: { framework, page } }) =>
    pageHead(
      "/standalone/" + framework + "/examples/" + page,
      page === "rtl"
        ? "RTL example"
        : page[0].toUpperCase() + page.slice(1) + " example"
    ),
  component: Page,
})
function Page() {
  const { framework, page, record } = Route.useLoaderData()
  const { title, parts, code, height } = record
  const path = "/standalone/" + framework + "-page-" + page
  const ext = framework === "vue" ? ".vue" : ".tsx"
  const other = framework === "vue" ? "react" : "vue"
  return (
    <div className="container-wrapper flex-1">
      <div className="container max-w-6xl py-10 md:py-14">
        <Link
          href={blocksPath(framework, blockCategory(page)) + "#" + page}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <IconArrowLeft className="size-4" />
          Back to Blocks
        </Link>
        <div className="mt-4 mb-5 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight">
            {title} · {framework === "vue" ? "Vue" : "React"}
          </h1>
          <div className="flex items-center gap-4 text-sm">
            <Link
              href={"/standalone/" + other + "/examples/" + page}
              className="text-muted-foreground hover:text-foreground"
            >
              Switch to {other === "vue" ? "Vue" : "React"}
            </Link>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Save the standalone version as{" "}
          <code className="text-foreground">{"page-" + page + ext}</code>. The
          modular version imports the components below. Download the ZIP to get
          all the files together.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <span>Included components</span>
          {record.helpers?.includes("icons.ts") && (
            <Link
              className="rounded-md bg-muted px-2 py-1 font-mono text-xs hover:underline"
              href="/docs/icons"
            >
              icons.ts
            </Link>
          )}
          {parts.map((part) => (
            <Link
              className="rounded-md bg-muted px-2 py-1 font-mono text-xs hover:underline"
              key={part}
              href={"/docs/components/" + framework + "/" + part}
            >
              {part + ext}
            </Link>
          ))}
        </div>
        <StandaloneExample
          title={title}
          code={code}
          height={height}
          src={path + ".html"}
        />
      </div>
    </div>
  )
}
