import { frameworks, defaultFramework, isAdapter } from "@spanui/frameworks"
import { notFound } from "@tanstack/react-router"
import { blockCategories, blocksPath } from "@spanui/navigation"
import { loadBlocks, BlocksPage } from "@/components/spanui-blocks"
import { pageHead } from "@/lib/head"

export async function loadCategory(slug = "") {
  const parts = slug ? slug.split("/") : []
  const framework = isAdapter(parts[0]) ? parts[0] : defaultFramework
  const category = parts[framework === defaultFramework ? 0 : 1] ?? "featured"
  const label = blockCategories.find((name) => name.toLowerCase() === category)
  const path = blocksPath(framework, category)
  if (!label || path !== "/blocks" + (slug ? "/" + slug : "")) throw notFound()
  return {
    head: pageHead(
      path,
      label + " Blocks · " + frameworks[framework].label,
      "Preview and download complete dashboards, sidebars and authentication forms built with SpanUI for React and Vue."
    ),
    blocks: await loadBlocks({ framework, category }),
  }
}
export function CategoryPage({
  data,
}: {
  data: Awaited<ReturnType<typeof loadCategory>>
}) {
  return (
    <BlocksPage
      key={data.blocks.framework + data.blocks.category}
      {...data.blocks}
    />
  )
}
