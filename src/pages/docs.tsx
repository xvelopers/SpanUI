import { HtmlSource, htmlToc, readHtml } from "@/components/html-source"
import { adapterOfParam } from "@/lib/framework"
import { frameworks, defaultFramework } from "@spanui/frameworks"
import { Stack } from "@/generated/layouts/stack"
import { Inline } from "@/generated/layouts/inline"
import { LayoutGuide, loadLayout } from "@/components/spanui-layout-guide"
import Link from "@/components/site-link"
import { notFound } from "@tanstack/react-router"
import { standaloneDescriptions, standaloneRoute } from "@spanui/catalog"
import {
  components,
  guides,
  formTopics,
  apiLinks,
  layoutLinks,
  frameworkOf,
} from "@spanui/navigation"
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react"

import { DocsBaseSwitcher } from "@/components/docs-base-switcher"
import { DocsTableOfContents } from "@/components/docs-toc"
import { ModuleGuide, loadModule } from "@/components/spanui-module-guide"
import { FormGuide, loadForm } from "@/components/spanui-forms"
import { Guide } from "@/components/spanui-guides"
import { CopySource } from "@/components/standalone-preview"
import {
  readStandalone,
  StandaloneSource,
  standaloneToc,
} from "@/components/standalone-source"

import DocsLayout from "@/components/docs-layout"
import { pageHead } from "@/lib/head"
function resolve(slug: string[] = []) {
  if (slug[0] === "layouts") {
    const framework = adapterOfParam(slug[1])
    const links = layoutLinks(framework)
    const topic = links.find((item) => item.slug === slug[2])
    if (!topic || slug.length !== 3) throw notFound()
    return {
      layout: { framework, topic },
      title: topic.title + " · Layouts · " + frameworks[framework].label,
    }
  }
  if (["hooks", "composables", "utilities"].includes(slug[0])) {
    const path = "/docs/" + slug.join("/")
    const framework = frameworkOf(path)
    const topic = apiLinks(framework).find((item) => item.href === path)
    if (!topic) throw notFound()
    return {
      api: { topic, framework },
      title:
        topic.title +
        " · " +
        topic.section +
        " · " +
        frameworks[framework].label,
    }
  }
  if (slug[0] === "forms") {
    const fw = adapterOfParam(slug[1])
    const topic = formTopics.find((t) => t.slug === (slug[2] ?? ""))
    if (!topic || slug.length > 3) throw notFound()
    return {
      form: { framework: fw, topic },
      title:
        (topic.slug ? topic.title + " · " : "") +
        "Forms · " +
        frameworks[fw].label,
    }
  }
  const guide = guides.find((item) => item.name === slug.join("/"))
  if (guide) return { guide, title: guide.title }
  const route = standaloneRoute(slug)
  if (!route) throw notFound()
  const index = components.findIndex((item) => item.name === route.name)
  return { route, index, title: components[index].title }
}

export async function loadDocs(slug: string[] = []) {
  const section = resolve(slug)
  const { route, guide, title, index, form, api, layout } = section
  const path = "/docs" + (slug.length ? "/" + slug.join("/") : "")
  const framework =
    frameworks[(route ?? form)?.framework ?? defaultFramework].label
  let pageTitle = route ? title + " · " + framework : title
  let description = route
    ? standaloneDescriptions[route.name]
    : title + " for the SpanUI component library."
  if (guide?.name === "theming")
    description =
      "Preview SpanUI styles, customize a preset and apply theme.css to an existing React, Vue, Svelte, Angular or HTML project."
  if (route?.name === "carousel") {
    pageTitle = framework + " Carousel Without a Library"
    description = `Build a ${framework} carousel with CSS scroll snap, touch gestures and keyboard controls. Try the examples and copy the source without installing a slider package.`
  }
  if (form?.topic.slug === "validation") {
    pageTitle = framework + " Form Validation Without a Library"
    description = `Validate a ${framework} registration form with HTML constraints and local TypeScript rules. Try password confirmation, inline errors and required checkboxes.`
  }
  const head = pageHead(path, pageTitle, description)
  if (layout)
    return { head, kind: "layout" as const, data: await loadLayout(layout) }
  if (api) return { head, kind: "api" as const, data: await loadModule(api) }
  if (form) return { head, kind: "form" as const, data: await loadForm(form) }
  if (guide) return { head, kind: "guide" as const, guide, title }
  const files =
    route.framework === "html"
      ? await readHtml(route.name)
      : await readStandalone(route, true)
  return {
    head,
    kind: "component" as const,
    route,
    title,
    index,
    bytes: new TextEncoder().encode(files.code).length,
    files,
  }
}

type DocsData = Awaited<ReturnType<typeof loadDocs>>
export function DocsPage({ data }: { data: DocsData }) {
  return (
    <DocsLayout>
      <Article data={data} />
    </DocsLayout>
  )
}
function Article({ data }: { data: DocsData }) {
  if (data.kind === "layout") return <LayoutGuide {...data.data} />
  if (data.kind === "api") return <ModuleGuide {...data.data} />
  if (data.kind === "form") return <FormGuide {...data.data} />
  if (data.kind === "guide")
    return (
      <article className="guide-article">
        <h1 className="article-title">{data.title}</h1>
        <div className="typeset">
          <Guide name={data.guide.name} />
        </div>
      </article>
    )
  const { route, index, title, files } = data
  const toc =
    "sources" in files ? htmlToc(files.examples) : standaloneToc(files.examples)
  const prefix = "/docs/components/" + route.framework + "/"
  const previous = components[index - 1],
    next = components[index + 1]
  return (
    <div data-slot="docs" className="component-docs">
      <article className="component-article">
        <Inline justify="between" gap="sm">
          <Link href={"/standalone/" + route.framework} className="back-link">
            <IconArrowLeft className="link-icon" />
            All components
          </Link>
          <CopySource source={files.raw} label="Copy page" />
        </Inline>
        <Stack gap="sm">
          <h1 className="page-title">{title}</h1>
          <p className="page-description">
            {route.name === "carousel"
              ? "Build a carousel without a slider library. CSS scroll snap aligns each slide after a swipe. Focus the carousel and use the left and right arrow keys to move between slides."
              : standaloneDescriptions[route.name]}
          </p>
          <p className="component-stats">
            {data.bytes < 1024
              ? data.bytes + " bytes"
              : (data.bytes / 1024).toFixed(1) + " KiB"}{" "}
            of standalone source ·{" "}
            {"sources" in files
              ? files.dependencies.length +
                " additional component styles included"
              : files.dependencies.length +
                " local " +
                (files.dependencies.length === 1
                  ? "dependency"
                  : "dependencies") +
                " in the modular version"}
          </p>
        </Stack>
        <DocsBaseSwitcher base={route.framework} component={route.name} />
        <div className="typeset">
          {"sources" in files ? (
            <HtmlSource key={route.name} data={files} />
          ) : (
            <StandaloneSource data={files} />
          )}
        </div>
        <nav aria-label="Component pages" className="component-pager">
          {previous && (
            <Link className="pager-link" href={prefix + previous.name}>
              <IconArrowLeft className="link-icon" />
              {previous.title}
            </Link>
          )}
          {next && (
            <Link className="pager-next" href={prefix + next.name}>
              {next.title}
              <IconArrowRight className="link-icon" />
            </Link>
          )}
        </nav>
      </article>
      <aside className="docs-outline">
        <DocsTableOfContents toc={toc} />
      </aside>
    </div>
  )
}
