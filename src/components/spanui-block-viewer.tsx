import { frameworks, type Framework } from "@spanui/frameworks"
import * as React from "react"
import {
  Maximize2Icon,
  MonitorIcon,
  TabletIcon,
  SmartphoneIcon,
  ExternalLinkIcon,
  RotateCcwIcon,
  FileTextIcon,
} from "@spanui/react/icons"
import Link from "@/components/site-link"
import { Input } from "@spanui/react/input"
import { helperPath } from "@spanui/form-files"
import { projectFile, projectSuffix } from "@spanui/layouts"
import {
  formTopics,
  formsPath,
  layoutLinks,
  partPath,
} from "@spanui/navigation"

import styles from "./spanui-blocks.module.css"
import { CopySource, ExportActions } from "./standalone-preview"

export type BlockInfo = {
  kind?: "layout-example"
  name: string
  title: string
  parts: string[]
  helpers?: string[]
  height: number
  code?: string
}

function entryName(block: BlockInfo) {
  if (block.kind === "layout-example") return "layout-example-" + block.name
  return (block.code === undefined ? "block-" : "page-") + block.name
}
const glyphs = {
  expand: Maximize2Icon,
  desktop: MonitorIcon,
  tablet: TabletIcon,
  mobile: SmartphoneIcon,
  open: ExternalLinkIcon,
  reset: RotateCcwIcon,
  file: FileTextIcon,
}
function Glyph({ name }: { name: keyof typeof glyphs }) {
  const Icon = glyphs[name]
  return <Icon />
}
function Files({
  block,
  framework,
}: {
  block: BlockInfo
  framework: Framework
}) {
  const main = entryName(block)
  const ext = "." + frameworks[framework].extension
  const [file, select] = React.useState(main)
  const helpers = block.helpers ?? []
  const filename = (id: string) =>
    id === main ? id + ext : projectFile(helpers.includes(id) ? id : id + ext)
  const url = helpers.includes(file)
    ? helperPath(framework, file, main)
    : "/standalone/" +
      framework +
      "-" +
      file +
      (file === main ? ".txt" : projectSuffix(file))
  const [fetched, setSource] = React.useState("")
  const inline = file === main ? block.code : undefined
  const source = inline ?? fetched
  const [failed, fail] = React.useState(false)
  const [attempt, retry] = React.useState(0)
  React.useEffect(() => {
    if (inline !== undefined) return
    const controller = new AbortController()
    fetch(url, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw Error()
        return response.text()
      })
      .then((text) => {
        if (!controller.signal.aborted) setSource(text)
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true)
      })
    return () => controller.abort()
  }, [url, attempt, inline])
  return (
    <div className={styles.files}>
      <nav aria-label="Block files">
        <strong>Files</strong>
        {[main, ...block.parts, ...helpers].map((part) => (
          <button
            type="button"
            key={part}
            aria-pressed={file === part}
            onClick={() => {
              if (part === file) return
              setSource("")
              fail(false)
              select(part)
            }}
          >
            <Glyph name="file" />
            {filename(part)}
          </button>
        ))}
      </nav>
      <div>
        <header>
          <code>{filename(file)}</code>
          {source && (
            <CopySource key={file} label="Copy file" source={source} />
          )}
        </header>
        {failed ? (
          <button
            type="button"
            onClick={() => {
              fail(false)
              retry((n) => n + 1)
            }}
          >
            Retry loading file
          </button>
        ) : (
          <pre key={file} tabIndex={0}>
            <code>{source || "Loading source…"}</code>
          </pre>
        )}
      </div>
    </div>
  )
}
export function BlockViewer({
  block,
  framework,
  eager,
}: {
  block: BlockInfo
  framework: Framework
  eager: boolean
}) {
  const [expanded, expand] = React.useState(false)
  const stage = React.useRef<HTMLDivElement>(null)
  const fallback = React.useRef<HTMLDialogElement>(null)
  const [code, setCode] = React.useState(false)
  const [size, resize] = React.useState(0)
  const [version, reset] = React.useState(0)
  const layout = layoutLinks(framework).find(
    (item) => item.relatedBlock === block.name
  )
  const topic = formTopics.find((t) => t.block === block.name)
  const path = "/standalone/" + framework + "-" + entryName(block)
  return (
    <section id={block.name} aria-label={block.title} className={styles.block}>
      <div className={styles.bar}>
        <div className={styles.switch}>
          {["Preview", "Code"].map((item, i) => (
            <button
              type="button"
              key={item}
              aria-pressed={code === !!i}
              onClick={() => setCode(!!i)}
            >
              {item}
            </button>
          ))}
        </div>
        <h2>
          <a href={"#" + block.name}>{block.title}</a>
        </h2>
        <div className={styles.actions}>
          {!code && (
            <div className={styles.tools}>
              {(["desktop", "tablet", "mobile"] as const).map((device, i) => {
                const width = [0, 768, 375][i]
                return (
                  <button
                    key={device}
                    title={device + " preview"}
                    aria-label={device + " preview"}
                    type="button"
                    aria-pressed={size === width}
                    onClick={() => resize(width)}
                  >
                    <Glyph name={device} />
                  </button>
                )
              })}
              <button
                type="button"
                aria-label="Refresh preview"
                title="Refresh preview"
                onClick={() => reset((n) => n + 1)}
              >
                <Glyph name="reset" />
              </button>
            </div>
          )}
          {!code && (
            <button
              className={styles.expand}
              type="button"
              aria-label="Full screen preview"
              title="Full screen preview"
              onClick={async () => {
                try {
                  await stage.current!.requestFullscreen()
                } catch {
                  const dialog = fallback.current!
                  expand(true)
                  dialog.showModal()
                }
              }}
            >
              <Glyph name="expand" />
            </button>
          )}
          <a
            href={path + ".html"}
            aria-label="Open in new tab"
            title="Open in new tab"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Glyph name="open" />
          </a>
        </div>
        <ExportActions
          path={path}
          code={block.code}
          className={styles.exports}
          downloadLabel={"Download " + block.name + " ZIP"}
        />
      </div>
      <div
        ref={stage}
        className={styles.stage}
        style={{
          height: block.height,
          minHeight: block.kind === "layout-example" && !code ? 0 : undefined,
        }}
      >
        <button
          className={styles.exit}
          onClick={() => document.exitFullscreen()}
        >
          Exit full screen
        </button>
        <iframe
          key={version}
          hidden={code}
          title={block.name + " " + framework + " preview"}
          loading={eager ? "eager" : "lazy"}
          src={path + ".html"}
          style={{ width: size ? size + "px" : "100%" }}
        />
        {code && <Files framework={framework} block={block} />}
      </div>
      <dialog
        ref={fallback}
        className={styles.full}
        onClose={() => expand(false)}
      >
        <button onClick={() => fallback.current?.close()}>Close preview</button>
        {expanded && (
          <iframe src={path + ".html"} title={block.name + " expanded"} />
        )}
      </dialog>
      <div className={styles.caption}>
        {layout ? (
          <Link href={layout.href}>Layout guide ↗</Link>
        ) : topic ? (
          <Link href={formsPath(framework, topic.slug)}>
            View form guide ↗
          </Link>
        ) : block.code !== undefined ? (
          <Link href={"/standalone/" + framework + "/examples/" + block.name}>
            View usage and imports ↗
          </Link>
        ) : (
          <code>{block.name}</code>
        )}
        <details className={styles.parts}>
          <summary>
            {block.parts.length} components
            {block.helpers?.length
              ? " + " + block.helpers.length + " helpers"
              : ""}
          </summary>
          <div>
            {block.parts.map((id) => (
              <Link key={id} href={partPath(framework, id)}>
                {id}
              </Link>
            ))}
            {block.helpers?.map((file) => (
              <a
                key={file}
                href={helperPath(framework, file, entryName(block))}
                download={file}
              >
                {file}
              </a>
            ))}
          </div>
        </details>
      </div>
    </section>
  )
}

export function BlockBrowser({
  blocks,
  framework,
}: {
  blocks: BlockInfo[]
  framework: Framework
}) {
  const [query, search] = React.useState("")
  const [grid, setGrid] = React.useState(false)
  const terms = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .map((w) => w.replaceAll("-", ""))
  const results = blocks.filter((b) => {
    const text = [b.name, b.title, ...b.parts, ...(b.helpers ?? [])]
      .join(" ")
      .toLowerCase()
      .replaceAll("-", "")
    return terms.every((t) => text.includes(t))
  })
  function open(name: string) {
    setGrid(false)
    requestAnimationFrame(() => {
      const node = document.getElementById(name)
      node?.scrollIntoView({ block: "start" })
      node
        ?.querySelector<HTMLAnchorElement>("h2 a")
        ?.focus({ preventScroll: true })
      history.replaceState(null, "", "#" + name)
    })
  }
  return (
    <>
      <div className={styles.filters}>
        <Input
          type="search"
          aria-label="Search blocks"
          placeholder="Search by block or component…"
          value={query}
          onChange={(e) => search(e.currentTarget.value)}
        />
        <span role="status">
          {results.length} {results.length === 1 ? "block" : "blocks"}
        </span>
        <div role="group" aria-label="View" className={styles.switch}>
          <button
            type="button"
            aria-pressed={!grid}
            onClick={() => setGrid(false)}
          >
            List
          </button>
          <button
            type="button"
            aria-pressed={grid}
            onClick={() => setGrid(true)}
          >
            Grid
          </button>
        </div>
      </div>
      {!results.length && (
        <div className={styles.empty}>
          No matching blocks in this category.{" "}
          <button onClick={() => search("")}>Clear search</button>
        </div>
      )}
      {grid ? (
        <div className={styles.grid}>
          {results.map((b) => (
            <button
              type="button"
              className={styles.tile}
              key={b.name}
              onClick={() => open(b.name)}
            >
              <span className={styles.thumb} inert>
                <iframe
                  tabIndex={-1}
                  aria-hidden="true"
                  loading="lazy"
                  title={b.name + " thumbnail"}
                  src={
                    "/standalone/" + framework + "-" + entryName(b) + ".html"
                  }
                />
              </span>
              <strong>{b.title}</strong>
              <small>{b.name}</small>
            </button>
          ))}
        </div>
      ) : (
        <div className={styles.list}>
          {results.map((block, i) => (
            <BlockViewer
              key={framework + block.name}
              block={block}
              framework={framework}
              eager={!i}
            />
          ))}
        </div>
      )}
    </>
  )
}
