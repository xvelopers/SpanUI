import * as React from "react"
import Link from "@/components/site-link"
import { useLocation } from "@tanstack/react-router"
import {
  apiLinks,
  components,
  comparisons,
  formLinks,
  formsPath,
  guides,
} from "@spanui/navigation"

import { IconBrandGithub, IconMenu2, IconPlus } from "@tabler/icons-react"
import { useFramework } from "./framework-provider"
import { ModeSwitcher } from "./mode-switcher"
import {
  GroupedNavigation,
  useNavigationPreferences,
} from "./spanui-grouped-nav"
import { DocsSearch } from "./spanui-search"
import { FrameworkSwitcher } from "./spanui-framework-switcher"

export function SpanUIHeader() {
  const path = useLocation({ select: (location) => location.pathname })
  const { framework } = useFramework()
  const examples = "/standalone/" + framework + "/examples"
  const pages = [
    { href: "/docs", title: "Docs" },
    { href: "/standalone/" + framework, title: "Components" },
    { href: framework === "vue" ? "/blocks/vue" : "/blocks", title: "Blocks" },
    { title: "Charts", href: "/docs/components/" + framework + "/chart" },
    { href: formsPath(framework), title: "Forms" },
    { href: "/docs/theming", title: "Theming" },
    { href: "/docs/mcp", title: "MCP" },
  ]
  const items = components.map(({ title, name }) => ({
    name,
    title,
    href: "/docs/components/" + framework + "/" + name,
  }))

  const menuLinks = pages.map(({ href, title }) => {
    const active =
      path === href ||
      (title === "Docs" &&
        /^\/docs\/(hooks|composables|utilities|layouts)\//.test(path)) ||
      (title === "Forms" && path.startsWith("/docs/forms/")) ||
      (title === "Blocks" &&
        (path.startsWith("/blocks/") || path.startsWith(examples + "/"))) ||
      (title === "Components" &&
        ((path.startsWith("/docs/components") && !path.endsWith("/chart")) ||
          path === examples))

    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className="block rounded-lg px-2.5 py-1.5 hover:bg-muted aria-[current=page]:bg-muted"
      >
        {title}
      </Link>
    )
  })
  return (
    <header className="sticky top-0 z-50 bg-background">
      <div className="flex h-(--header-height) items-center gap-1 px-3 sm:px-6 lg:gap-2">
        <FrameworkSwitcher />
        <nav
          aria-label="Main"
          className="hidden items-center text-sm font-medium lg:flex"
        >
          {menuLinks}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2 xl:gap-3">
          <button
            popoverTarget="site-menu"
            aria-label="Menu"
            className="flex h-8 items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium hover:bg-muted lg:hidden"
          >
            <IconMenu2 size={17} />
            <span className="hidden sm:inline">Menu</span>
          </button>
          <div
            key={path}
            popover="auto"
            id="site-menu"
            className="fixed top-14 right-3 left-auto m-0 min-w-52 rounded-2xl border bg-popover p-2 text-sm font-medium text-popover-foreground shadow-lg lg:hidden"
            onClick={(event) => {
              if ((event.target as Element).closest("a"))
                event.currentTarget.hidePopover()
            }}
          >
            {menuLinks}
            <Link
              className="block rounded-lg px-2.5 py-1.5 hover:bg-muted sm:hidden"
              href="/docs/installation"
            >
              New project
            </Link>
            <a
              className="block rounded-lg px-2.5 py-1.5 hover:bg-muted sm:hidden"
              href="https://github.com/xvelopers/SpanUI"
            >
              GitHub
            </a>
          </div>
          <DocsSearch
            key={path + framework}
            path={path}
            framework={framework}
            pages={pages}
            items={items}
          />
          <div className="hidden h-4 w-px bg-border sm:block" />
          <a
            className="hidden items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-xs text-muted-foreground hover:text-foreground sm:inline-flex"
            href="https://github.com/xvelopers/SpanUI"
            aria-label="SpanUI on GitHub"
          >
            <IconBrandGithub
              size={17}
              className="text-foreground"
              strokeWidth={2.2}
            />
            <span className="hidden xl:inline">GitHub</span>
          </a>
          <div className="hidden h-4 w-px bg-border sm:block" />
          <ModeSwitcher />
          <div className="hidden h-4 w-px bg-border sm:block" />
          <Link
            href="/docs/installation"
            className="hidden h-8 items-center gap-1 rounded-lg bg-primary px-2.5 text-[13px] font-medium text-primary-foreground hover:bg-primary/85 sm:inline-flex"
          >
            <IconPlus size={14} /> New
          </Link>
        </div>
      </div>
    </header>
  )
}
export function SpanUISidebar() {
  const path = useLocation({ select: (location) => location.pathname })
  const { framework } = useFramework()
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
        <h2 className="mt-6 mb-2 px-2 text-xs font-medium text-muted-foreground">
          Comparisons
        </h2>
        {Object.values(comparisons).map(link)}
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
