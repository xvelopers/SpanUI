import { Inline } from "@/generated/layouts/inline"
import { createFileRoute, notFound } from "@tanstack/react-router"
import { pageHead } from "@/lib/head"
import { frameworkOfParam } from "@/lib/framework"
import Link from "@/components/site-link"

import { blockCategory, blocksPath } from "@spanui/navigation"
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
    <div className="catalog-page">
      <div className="example-page">
        <Link
          href={blocksPath(framework, blockCategory(page)) + "#" + page}
          className="back-link"
        >
          <IconArrowLeft className="link-icon" />
          Back to Blocks
        </Link>
        <Inline gap="md" justify="between" className="example-meta">
          <h1 className="page-title">
            {title} · {framework === "vue" ? "Vue" : "React"}
          </h1>
          <div className="example-nav">
            <Link
              href={"/standalone/" + other + "/examples/" + page}
              className="example-nav-link"
            >
              Switch to {other === "vue" ? "Vue" : "React"}
            </Link>
          </div>
        </Inline>
        <p className="caption">
          Save the standalone version as{" "}
          <code className="foreground">{"page-" + page + ext}</code>. The
          modular version imports the components below. Download the ZIP to get
          all the files together.
        </p>
        <div className="example-tags">
          <span>Included components</span>
          {record.helpers?.includes("icons.ts") && (
            <Link className="example-tag" href="/docs/icons">
              icons.ts
            </Link>
          )}
          {parts.map((part) => (
            <Link
              className="example-tag"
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
