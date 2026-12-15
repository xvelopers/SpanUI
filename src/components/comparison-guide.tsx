import { type Framework } from "@spanui/frameworks"
import type { ReactNode } from "react"
import { comparisons } from "@spanui/navigation"
import { BlogArticle } from "./blog"
import { posts } from "@/lib/blog"
import { readExamples } from "./standalone-source"
import { StandaloneExample } from "./standalone-preview"

export async function loadDemo(
  framework: Framework,
  name: string,
  suffix: string
) {
  const examples = await readExamples(framework, name)
  const example = examples.find((item) => item.suffix === suffix)
  const src = "/standalone/" + framework + "-" + name + "--" + suffix + ".html"
  if (!example) throw Error("Missing example " + src)
  return {
    src,
    code: example.code,
    height: example.height,
    title: example.title,
  }
}

export function ComparisonGuide({
  page,
  title,
  children,
}: {
  page: keyof typeof comparisons
  title: string
  children: ReactNode
}) {
  const post = posts.find((item) => item.href === comparisons[page].href)!
  return (
    <BlogArticle post={post} title={title} comparison={page}>
      {children}
    </BlogArticle>
  )
}

export function Demo({ demo }: { demo: Awaited<ReturnType<typeof loadDemo>> }) {
  return (
    <>
      <StandaloneExample key={demo.src} {...demo} highlight />
      <p>
        <strong>Copy standalone</strong> includes the entire example in one
        file. To reuse individual components, choose{" "}
        <strong>Copy modular</strong> in the arrow menu and download the ZIP for
        its local imports.
      </p>
    </>
  )
}
