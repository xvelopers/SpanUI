import { createFileRoute, notFound } from "@tanstack/react-router"
import { DesignStudy } from "@/components/design-study"
import { designHead } from "@/lib/design-head"
import { designs } from "@/lib/designs"

export const Route = createFileRoute("/design/$domain")({
  loader: ({ params }) => {
    const d = designs.find((d) => d.domain === params.domain)
    if (!d) throw notFound()
    return d
  },
  head: ({ loaderData }) => (loaderData ? designHead(loaderData) : {}),
  component: Page,
})
function Page() {
  return (
    <DesignStudy
      key={Route.useParams().domain}
      design={Route.useLoaderData()}
    />
  )
}
