import assert from "node:assert/strict"
import { comparisons } from "../components/navigation.ts"
import { sitePaths } from "../src/lib/paths.ts"

const upstreamName = /shadcn/i
const creditLink = '<a href="https://ui.shadcn.com/">shadcn/ui</a>'

const comparisonPaths = Object.values(comparisons).map(({ href }) => href)
// Vite can split route components into their own content-hashed chunks.
const comparisonChunk =
  /(?:compare\.shadcn|docs\.shadcn(?:-vue)?-without-tailwind)-[\w-]+\.js/g
const pages = new Set(sitePaths())

// Keep the required credit and editorial comparisons separate from UI branding.
export function checkBranding(text, path) {
  const page = path.replace(/\/index\.html$/, "") || "/"
  if (!upstreamName.test(text) && page !== "/docs") return
  if (page === "/docs") {
    const credit = text.match(/<p id="credits">([\s\S]*?)<\/p>/)?.[1]
    assert.ok(credit?.includes(creditLink), "Missing shadcn/ui credit")
    assert.ok(credit.includes('<a href="/license.txt">MIT license</a>'))
    text = text.replace(credit, credit.replace(creditLink, ""))
  }
  const bundle = path.startsWith("/assets/") && path.endsWith(".js")
  // Only site pages and their router bundle contain comparison navigation.
  // Keep the original strict check for all exports, archives and previews.
  if (bundle || pages.has(page)) {
    text = text.replaceAll(comparisonChunk, "")
    for (const href of comparisonPaths) text = text.replaceAll(href, "")
    text = text.replaceAll(comparisons.overview.title, "")
    if (page === "/" || bundle)
      text = text.replaceAll("Compare SpanUI with shadcn/ui", "")
  }
  if (bundle)
    text = text.replaceAll(
      /CompareShadcnRoute|DocsShadcn(Vue)?WithoutTailwindRoute/g,
      ""
    )
  if (bundle && text.includes("credits")) {
    // Only the exact Introduction credit link may appear in its lazy chunk.
    text = text.replace(
      /href:[`"']https:\/\/ui\.shadcn\.com\/[`"'],children:[`"']shadcn\/ui[`"']/,
      ""
    )
  }
  if (
    comparisonPaths.includes(page) ||
    (bundle && path.replace(comparisonChunk, "") === "/assets/") ||
    (bundle && text.includes("data-comparison"))
  ) {
    text = text
      .replaceAll(/https:\/\/(ui\.shadcn\.com|shadcn-vue\.com)\//g, "")
      .replaceAll(
        /shadcn\/ui|shadcn-vue|#shadcn|shadcn (?:alternative )?without Tailwind/g,
        ""
      )
  }
  assert.ok(!upstreamName.test(text), path + " contains upstream branding")
}
