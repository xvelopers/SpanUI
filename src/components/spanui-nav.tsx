import { isAdapter, defaultFramework } from "@spanui/frameworks"
import { Button } from "@spanui/react/button"
import * as React from "react"
import Link from "@/components/site-link"
import { useLocation } from "@tanstack/react-router"
import {
  apiLinks,
  blocksPath,
  components,
  comparisons,
  formLinks,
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
  const adapter = isAdapter(framework) ? framework : defaultFramework
  const examples = "/standalone/" + framework + "/examples"
  const pages = [
    { href: "/docs", title: "Docs" },
    { href: "/standalone/" + framework, title: "Components" },
    { href: blocksPath(adapter), title: "Blocks" },
    { title: "Templates", href: "/templates" },
    { title: "Design", href: "/design" },
    {
      title: "Charts",
      href: "/docs/components/" + framework + "/chart",
      searchOnly: true,
    },
    { href: "/docs/theming", title: "Theming", searchOnly: true },
    { href: "/docs/mcp", title: "MCP" },
    { href: "/blog", title: "Blog" },
  ]
  const items = components.map(({ title, name }) => ({
    name,
    title,
    href: "/docs/components/" + framework + "/" + name,
  }))

  const menuLinks = pages.map(({ href, title, searchOnly }) => {
    if (searchOnly) return null
    const active =
      path === href ||
      (title === "Design" && path.startsWith("/design/")) ||
      (title === "Docs" &&
        (path === "/docs/theming" ||
          /^\/docs\/(hooks|composables|utilities|layouts|forms)\//.test(
            path
          ))) ||
      (title === "Blog" &&
        (path.startsWith("/blog/") ||
          Object.values(comparisons).some((item) => item.href === path))) ||
      (title === "Blocks" &&
        (path.startsWith("/blocks/") || path.startsWith(examples + "/"))) ||
      (title === "Components" &&
        (path.startsWith("/docs/components") || path === examples))

    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className="site-nav-link"
      >
        {title}
      </Link>
    )
  })
  return (
    <header className="site-header">
      <div className="header-inner">
        <FrameworkSwitcher />
        <nav aria-label="Main" className="primary-nav">
          {menuLinks}
        </nav>
        <div className="header-tools">
          <Button
            variant="ghost"
            popoverTarget="site-menu"
            aria-label="Menu"
            className="menu-button"
          >
            <IconMenu2 size={17} />
            <span className="menu-label">Menu</span>
          </Button>
          <div
            key={path}
            popover="auto"
            id="site-menu"
            className="site-menu"
            onClick={(event) => {
              if ((event.target as Element).closest("a"))
                event.currentTarget.hidePopover()
            }}
          >
            {menuLinks}
            <Link className="mobile-link" href="/create">
              New project
            </Link>
            <a
              className="mobile-link"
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
          <div className="nav-divider" />
          <a
            className="repository-link"
            href="https://github.com/xvelopers/SpanUI"
            aria-label="SpanUI on GitHub"
          >
            <IconBrandGithub
              size={17}
              className="foreground"
              strokeWidth={2.2}
            />
            <span className="repository-label">GitHub</span>
          </a>
          <div className="nav-divider" />
          <ModeSwitcher />
          <div className="nav-divider" />
          {path === "/create" ? (
            <Button
              className="create-header-export"
              onClick={() =>
                document
                  .querySelector<HTMLDialogElement>("#create-export")
                  ?.showModal()
              }
            >
              Get Code
            </Button>
          ) : (
            <Link href="/create" className="new-project">
              <IconPlus size={14} /> New
            </Link>
          )}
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
      className="sidebar-link"
    >
      {title}
    </Link>
  )
  return (
    <aside ref={ref} className="docs-rail">
      <nav aria-label="Documentation" className="rail-content">
        <h2 className="rail-label">Getting started</h2>
        {guides.map(({ name, title }) =>
          link({ href: "/docs" + (name ? "/" + name : ""), title })
        )}
        {isAdapter(framework) && (
          <>
            <GroupedNavigation
              key={"layouts-" + path}
              path={path}
              framework={framework}
              {...layouts}
            />
            <h2 className="rail-section">Forms</h2>
            {formLinks(framework).map(link)}
            {Array.from(new Set(api.map((item) => item.section))).map(
              (section) => (
                <React.Fragment key={section}>
                  <h2 className="rail-section">{section}</h2>
                  {api.filter((item) => item.section === section).map(link)}
                </React.Fragment>
              )
            )}
          </>
        )}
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
