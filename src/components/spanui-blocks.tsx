import { adapterIds, frameworks, type Framework } from "@spanui/frameworks"
import Link from "@/components/site-link"
import {
  blockCategory,
  blocksPath,
  blockCategories as groups,
} from "@spanui/navigation"

import { readFileFromRoot } from "@/lib/read-file"

import { BlockBrowser, type BlockInfo } from "./spanui-block-viewer"
import styles from "./spanui-blocks.module.css"
import { readPageExamples } from "./standalone-source"

const featured = [
  "dashboard-01",
  "tasks",
  "sidebar-07",
  "sidebar-03",
  "login-03",
  "login-04",
]
export async function loadBlocks({
  framework,
  category,
}: {
  framework: Framework
  category: string
}) {
  const [manifest, pages] = await Promise.all([
    readFileFromRoot("public/standalone/" + framework + "-blocks.json"),
    readPageExamples(framework),
  ])
  const blocks: BlockInfo[] = JSON.parse(manifest)
  const all = [...blocks, ...pages].sort(
    (a, b) =>
      groups.findIndex(
        (label) => label.toLowerCase() === blockCategory(a.name)
      ) -
      groups.findIndex((label) => label.toLowerCase() === blockCategory(b.name))
  )
  const selected =
    category === "featured"
      ? featured.map((name) => all.find((b) => b.name === name)!)
      : all.filter(
          (b) => category === "all" || blockCategory(b.name) === category
        )
  return { framework, category, selected, count: all.length }
}
export function BlocksPage({
  framework,
  category,
  selected,
  count,
}: Awaited<ReturnType<typeof loadBlocks>>) {
  const path = (group: string, fw: Framework = framework) =>
    blocksPath(fw, group)
  const next =
    groups[
      (groups.findIndex((g) => g.toLowerCase() === category) + 1) %
        groups.length
    ]
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <Link className={styles.eyebrow} href={path("all") + "#blocks"}>
          {count} blocks for React and Vue <span aria-hidden="true">→</span>
        </Link>
        <h1>Building Blocks for the Web</h1>
        <p>
          Explore complete pages, dashboards and navigation layouts. <br />
          Copy a single file, reuse local components or download the full ZIP.
        </p>
        <div>
          <a href="#blocks">Browse Blocks</a>
          <Link href={"/standalone/" + framework}>View Components</Link>
        </div>
      </header>
      <div id="blocks" className={styles.nav}>
        <nav aria-label="Block categories">
          {groups.map((label) => {
            const id = label.toLowerCase()
            return (
              <Link
                key={id}
                href={path(id) + "#blocks"}
                aria-current={category === id ? "page" : undefined}
              >
                {label}
              </Link>
            )
          })}
        </nav>
        <nav className={styles.switch} aria-label="Framework">
          {adapterIds.map((id) => (
            <Link
              key={id}
              href={path(category, id) + "#blocks"}
              aria-current={framework === id ? "page" : undefined}
            >
              {frameworks[id].label}
            </Link>
          ))}
        </nav>
      </div>
      <BlockBrowser
        key={framework + category}
        blocks={selected}
        framework={framework}
      />
      <div className={styles.next}>
        <Link href={path(next.toLowerCase()) + "#blocks"}>
          {next} blocks <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  )
}
