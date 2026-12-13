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
    const framework = slug[1]
    if (framework !== "react" && framework !== "vue") throw notFound()
    const links = layoutLinks(framework)
    const topic = links.find((item) => item.slug === slug[2])
    if (!topic || slug.length !== 3) throw notFound()
    return {
      layout: { framework, topic },
      title:
        topic.title +
        " · Layouts · " +
        (framework === "react" ? "React" : "Vue"),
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
        (framework === "vue" ? "Vue" : "React"),
    }
  }
  if (slug[0] === "forms") {
    const fw = slug[1]
    if (fw !== "react" && fw !== "vue") throw notFound()
    const topic = formTopics.find((t) => t.slug === (slug[2] ?? ""))
    if (!topic || slug.length > 3) throw notFound()
    return {
      form: { framework: fw, topic },
      title:
        (topic.slug ? topic.title + " · " : "") +
        "Forms · " +
        (fw === "react" ? "React" : "Vue"),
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
  const framework = (route ?? form)?.framework === "vue" ? "Vue" : "React"
  let pageTitle = route ? title + " · " + framework : title
  let description = route
    ? standaloneDescriptions[route.name]
    : title + " for the SpanUI component library."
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
  return {
    head,
    kind: "component" as const,
    route,
    title,
    index,
    files: await readStandalone(route, true),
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
      <article className="mx-auto w-full max-w-3xl px-4 py-10 md:py-12">
        <h1 className="mb-5 text-3xl font-semibold tracking-tight">
          {data.title}
        </h1>
        <div className="typeset">
          <Guide name={data.guide.name} />
        </div>
      </article>
    )
  const { route, index, title, files } = data
  const toc = standaloneToc(files.examples)
  const prefix = "/docs/components/" + route.framework + "/"
  const previous = components[index - 1],
    next = components[index + 1]
  return (
    <div data-slot="docs" className="flex items-stretch pb-8 text-[15px]">
      <article className="mx-auto flex w-full max-w-160 min-w-0 flex-1 flex-col gap-5 px-4 py-8 md:px-0 lg:py-10">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={"/standalone/" + route.framework}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <IconArrowLeft className="size-4" />
            All components
          </Link>
          <CopySource source={files.raw} label="Copy page" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="text-base text-muted-foreground">
            {route.name === "carousel"
              ? "Build a carousel without a slider library. CSS scroll snap aligns each slide after a swipe. Focus the carousel and use the left and right arrow keys to move between slides."
              : standaloneDescriptions[route.name]}
          </p>
        </div>
        <DocsBaseSwitcher base={route.framework} component={route.name} />
        <div className="typeset min-w-0">
          <StandaloneSource data={files} />
        </div>
        <nav
          aria-label="Component pages"
          className="flex items-center gap-2 border-t pt-6 text-sm font-medium"
        >
          {previous && (
            <Link
              className="inline-flex items-center gap-2"
              href={prefix + previous.name}
            >
              <IconArrowLeft className="size-4" />
              {previous.title}
            </Link>
          )}
          {next && (
            <Link
              className="ml-auto inline-flex items-center gap-2"
              href={prefix + next.name}
            >
              {next.title}
              <IconArrowRight className="size-4" />
            </Link>
          )}
        </nav>
      </article>
      <aside className="sticky top-(--header-height) hidden max-h-[90svh] w-(--sidebar-width) overflow-y-auto overscroll-contain px-6 py-10 xl:block">
        <DocsTableOfContents toc={toc} />
      </aside>
    </div>
  )
}
