import { createFileRoute, notFound } from "@tanstack/react-router"
import { frameworkIds } from "@spanui/frameworks"
import { loadDemo } from "@/components/comparison-guide"
import { blogPaths } from "@/lib/blog"
import { articleHead } from "@/lib/head"
import { BlogArticle } from "@/components/blog"
import { Anchor, Future, Functions, Lanes } from "@/components/css-next"
import {
  Dashboard,
  Frameworks,
  Modern,
  Native,
  Updates,
} from "@/components/blog-patterns"

const articles = {
  future: Future,
  functions: Functions,
  lanes: Lanes,
  anchor: Anchor,
  dashboard: Dashboard,
  frameworks: Frameworks,
  modern: Modern,
  native: Native,
  updates: Updates,
}

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = blogPaths.find((item) => item.href === "/blog/" + params.slug)
    if (!post) throw notFound()
    const examples =
      post.art === "updates"
        ? await Promise.all(
            frameworkIds.map(async (id) => ({
              id,
              ...(await loadDemo(id, "switch", "description")),
            }))
          )
        : []
    return { post, examples }
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post
    return post ? articleHead(post.href, post.title, post.description) : {}
  },
  component: Article,
})

function Article() {
  const { post, examples } = Route.useLoaderData()
  const Content = articles[post.art]
  return (
    <BlogArticle post={post}>
      <Content examples={examples} />
    </BlogArticle>
  )
}
