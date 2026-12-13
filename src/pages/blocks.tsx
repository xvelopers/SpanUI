import { notFound } from "@tanstack/react-router"
import { blockCategories, blocksPath } from "@pureui/navigation"
import { loadBlocks, BlocksPage } from "@/components/pureui-blocks"
import { pageHead } from "@/lib/head"

export async function loadCategory(slug = "") {
  const parts = slug ? slug.split("/") : []
  const framework = parts[0] === "vue" ? "vue" : "react"
  const category = parts[framework === "vue" ? 1 : 0] ?? "featured"
  const label = blockCategories.find((name) => name.toLowerCase() === category)
  const path = blocksPath(framework, category)
  if (!label || path !== "/blocks" + (slug ? "/" + slug : "")) throw notFound()
  return {
    head: pageHead(
      path,
      label + " Blocks · " + (framework === "vue" ? "Vue" : "React"),
      "Preview and download complete dashboards, sidebars and authentication forms built with PureUI for React and Vue."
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
