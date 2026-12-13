import type { ReactNode } from "react"
import { comparisons } from "@spanui/navigation"
import DocsLayout from "./docs-layout"
import Link from "./site-link"
import { readExamples } from "./standalone-source"
import { StandaloneExample } from "./standalone-preview"

export async function loadDemo(
  framework: "react" | "vue",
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
  return (
    <DocsLayout>
      <article
        data-comparison={page}
        className="mx-auto w-full max-w-3xl px-4 py-10 md:py-12"
      >
        <h1 className="mb-4 text-3xl font-semibold tracking-tight text-balance">
          {title}
        </h1>
        <div className="typeset">{children}</div>
        <nav
          aria-label="Related guides"
          className="mt-10 flex flex-wrap justify-between gap-4 border-t pt-5 text-sm font-medium"
        >
          {Object.values(comparisons)
            .filter((item) => item !== comparisons[page])
            .map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:underline underline-offset-4"
              >
                {item.title} →
              </Link>
            ))}
        </nav>
      </article>
    </DocsLayout>
  )
}

export function Demo({ demo }: { demo: Awaited<ReturnType<typeof loadDemo>> }) {
  return (
    <>
      <StandaloneExample key={demo.src} {...demo} />
      <p>
        <strong>Copy standalone</strong> includes the entire example in one
        file. To reuse individual components, choose{" "}
        <strong>Copy modular</strong> in the arrow menu and download the ZIP for
        its local imports.
      </p>
    </>
  )
}
