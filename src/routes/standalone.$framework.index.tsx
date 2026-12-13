import { frameworks } from "@spanui/frameworks"
import { createFileRoute } from "@tanstack/react-router"
import { pageHead } from "@/lib/head"
import { frameworkOfParam } from "@/lib/framework"
import { components } from "@spanui/navigation"
import { StandaloneGallery } from "@/components/standalone-gallery"
export const Route = createFileRoute("/standalone/$framework/")({
  validateSearch: (
    search: Record<string, unknown>
  ): { color?: string; q?: string } => ({
    color: typeof search.color === "string" ? search.color : undefined,
    q: search.q == null ? undefined : String(search.q),
  }),
  loader: ({ params }) => frameworkOfParam(params.framework),
  head: ({ params }) => {
    const {
      label: name,
      version,
      extension,
    } = frameworks[frameworkOfParam(params.framework)]
    return pageHead(
      "/standalone/" + params.framework,
      `Copy-Paste ${name} Components Without Tailwind`,
      params.framework === "html"
        ? `Copy ${components.length} HTML components with plain CSS and vanilla JavaScript. No build tools or packages required.`
        : `Preview ${components.length} ${name} ${version} components and copy each as a single .${extension} file with embedded CSS. No Tailwind or additional UI packages required.`
    )
  },
  component: Gallery,
})
function Gallery() {
  const framework = Route.useLoaderData()
  return (
    <div className="catalog-page">
      <div className="catalog-container">
        <StandaloneGallery
          key={framework}
          entries={components}
          framework={framework}
        />
      </div>
    </div>
  )
}
