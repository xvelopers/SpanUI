import * as React from "react"
import Link from "@/components/site-link"
import { useLocation } from "@tanstack/react-router"
import {
  apiLinks,
  components,
  formLinks,
  formsPath,
  frameworkOf,
  guides,
} from "@spanui/navigation"

import { HomeHeader } from "./home/header"
import { ModeSwitcher } from "./mode-switcher"
import {
  GroupedNavigation,
  useNavigationPreferences,
} from "./spanui-grouped-nav"
import { DocsSearch } from "./spanui-search"
import { FrameworkSwitcher } from "./spanui-framework-switcher"

export function useFramework(path: string) {
  const [saved, setSaved] = React.useState<"react" | "vue">("react")
  // Shared guides have no framework in the URL. The unprefixed block
  // categories and hooks, however, are explicit React destinations.
  const shared =
    path === "/" ||
    guides.some(({ name }) => path === (name ? "/docs/" + name : "/docs"))
  const current = shared ? null : frameworkOf(path)
  React.useEffect(() => {
    try {
      if (current) localStorage.setItem("spanui:framework", current)
      else
        setSaved(
          localStorage.getItem("spanui:framework") === "vue" ? "vue" : "react"
        )
    } catch {
      // Storage may be disabled.
    }
  }, [current])
  return current ?? saved
}

function useNavigation() {
  const path = useLocation({ select: (location) => location.pathname })
  const framework = useFramework(path)
  const pages = [
    { href: "/docs", title: "Docs" },
    { href: "/standalone/" + framework, title: "Components" },
    { href: framework === "vue" ? "/blocks/vue" : "/blocks", title: "Blocks" },
    { href: formsPath(framework), title: "Forms" },
    { href: "/docs/theming", title: "Theming" },
    { href: "/docs/mcp", title: "MCP" },
  ]
  const items = components.map(({ title, name }) => ({
    name,
    title,
    href: "/docs/components/" + framework + "/" + name,
  }))
  return {
    path,
    framework,
    pages,
    items,
    examples: "/standalone/" + framework + "/examples",
  }
}

export function SpanUIHeader() {
  const { path, pages, items, examples, framework } = useNavigation()
  if (path === "/")
    return (
      <HomeHeader
        key={framework}
        path={path}
        framework={framework}
        pages={pages}
        items={items}
      />
    )
  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="container-wrapper px-3 sm:px-5 lg:ps-2">
        <div className="flex h-(--header-height) items-center gap-3 lg:gap-4">
          <FrameworkSwitcher path={path} framework={framework} />
          <nav
            aria-label="Main"
            className="hidden items-center gap-3 md:flex lg:gap-5"
          >
            {pages.map(({ href, title }) => {
              const active =
                path === href ||
                (title === "Docs" &&
                  /^\/docs\/(hooks|composables|utilities|layouts)\//.test(
                    path
                  )) ||
                (title === "Forms" && path.startsWith("/docs/forms/")) ||
                (title === "Blocks" &&
                  (path.startsWith("/blocks/") ||
                    path.startsWith(examples + "/"))) ||
                (title === "Components" &&
                  (path.startsWith("/docs/components") || path === examples))
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground"
                >
                  {title}
                </Link>
              )
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <DocsSearch
              key={path + framework}
              path={path}
              framework={framework}
              pages={pages}
              items={items}
            />
            <ModeSwitcher />
          </div>
        </div>
      </div>
    </header>
  )
}

export function SpanUISidebar() {
  const { path, framework } = useNavigation()
  const components = useNavigationPreferences("components")
  const layouts = useNavigationPreferences("layouts")
  const api = apiLinks(framework)
  const ref = React.useRef<HTMLElement>(null)
  const view = path.startsWith("/docs/components/")
    ? components.preferences.view
    : path.startsWith("/docs/layouts/")
      ? layouts.preferences.view
      : null
  React.useLayoutEffect(() => {
    const current = ref.current?.querySelector('a[aria-current="page"]')
    if (current && ref.current) {
      const box = current.getBoundingClientRect()
      const frame = ref.current.getBoundingClientRect()
      const top = frame.top + (view ? 40 : 0)
      if (box.bottom > frame.bottom || box.top < top)
        ref.current.scrollTop += box.top - frame.top - frame.height / 2
    }
  }, [path, view, components.ready, layouts.ready])
  const link = ({ href, title }: { href: string; title: string }) => (
    <Link
      key={href}
      href={href}
      aria-current={path === href ? "page" : undefined}
      className="block w-fit rounded-lg px-2 py-1 text-[13px] hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:font-medium"
    >
      {title}
    </Link>
  )
  return (
    <aside
      ref={ref}
      className="sticky top-[calc(var(--header-height)+1px)] hidden h-[calc(100svh-var(--header-height)-1px)] scroll-pt-10 overflow-y-auto overscroll-contain px-4 lg:block"
    >
      <nav aria-label="Documentation" className="py-8">
        <h2 className="mb-2 px-2 text-xs font-medium text-muted-foreground">
          Getting started
        </h2>
        {guides.map(({ name, title }) =>
          link({ href: "/docs" + (name ? "/" + name : ""), title })
        )}
        <GroupedNavigation
          key={"layouts-" + path}
          path={path}
          framework={framework}
          {...layouts}
        />
        <h2 className="mt-6 mb-2 px-2 text-xs font-medium text-muted-foreground">
          Forms
        </h2>
        {formLinks(framework).map(link)}
        {Array.from(new Set(api.map((item) => item.section))).map((section) => (
          <React.Fragment key={section}>
            <h2 className="mt-6 mb-2 px-2 text-xs font-medium text-muted-foreground">
              {section}
            </h2>
            {api.filter((item) => item.section === section).map(link)}
          </React.Fragment>
        ))}
        <GroupedNavigation
          key={"components-" + path}
          path={path}
          framework={framework}
          {...components}
        />
      </nav>
    </aside>
  )
}
