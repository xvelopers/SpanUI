import { createFileRoute } from "@tanstack/react-router"
import { CategoryPage } from "@/pages/blocks"

export const Route = createFileRoute("/blocks/$")({
  loader: async ({ params }) =>
    (await import("@/pages/blocks")).loadCategory(params._splat),
  head: ({ loaderData }) => loaderData?.head ?? {},
  component: Page,
})

function Page() {
  return <CategoryPage data={Route.useLoaderData()} />
}
