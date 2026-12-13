import { createFileRoute } from "@tanstack/react-router"
import { pageHead } from "@/lib/head"
import { frameworkOfParam } from "@/lib/framework"
import { components } from "@pureui/navigation"
import { StandaloneGallery } from "@/components/standalone-gallery"
export const Route = createFileRoute("/standalone/$framework/")({
  validateSearch: (
    search: Record<string, unknown>
  ): { color?: string; q?: string } => ({
    color: typeof search.color === "string" ? search.color : undefined,
    q: search.q == null ? undefined : String(search.q),
  }),
  loader: ({ params }) => frameworkOfParam(params.framework),
  head: ({ params }) =>
    pageHead(
      "/standalone/" + params.framework,
      (params.framework === "vue" ? "Vue" : "React") + " components"
    ),
  component: Gallery,
})
function Gallery() {
  const framework = Route.useLoaderData()
  return (
    <div className="container-wrapper flex-1">
      <div className="container py-10 md:py-14">
        <StandaloneGallery
          key={framework}
          entries={components}
          framework={framework}
        />
      </div>
    </div>
  )
}
