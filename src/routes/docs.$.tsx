import { createFileRoute } from "@tanstack/react-router"
import { DocsPage } from "@/pages/docs"

export const Route = createFileRoute("/docs/$")({
  loader: async ({ params }) =>
    (await import("@/pages/docs")).loadDocs(params._splat?.split("/")),
  head: ({ loaderData }) => loaderData?.head ?? {},
  component: Page,
})

function Page() {
  return <DocsPage data={Route.useLoaderData()} />
}
