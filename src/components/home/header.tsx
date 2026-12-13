import { IconBrandGithub, IconMenu2, IconPlus } from "@tabler/icons-react"
import Link from "../site-link"
import { ModeSwitcher } from "../mode-switcher"
import { DocsSearch } from "../spanui-search"

export function HomeHeader(props: React.ComponentProps<typeof DocsSearch>) {
  const pages = [...props.pages]
  pages.splice(3, 0, {
    title: "Charts",
    href: "/docs/components/" + props.framework + "/chart",
  })
  return (
    <header className="sticky top-0 z-50 bg-background">
      <div className="mx-auto flex h-(--header-height) items-center gap-4 px-3 sm:px-6">
        <button
          popoverTarget="home-menu"
          className="hidden items-center gap-2 text-lg font-medium md:flex lg:hidden"
        >
          <IconMenu2 size={18} /> Menu
        </button>
        <div
          popover="auto"
          id="home-menu"
          className="fixed top-14 left-5 m-0 min-w-52 rounded-2xl border bg-popover p-2 text-popover-foreground shadow-lg lg:hidden"
        >
          {pages.map((page) => (
            <Link
              className="block rounded-lg px-3 py-2 text-sm hover:bg-muted"
              key={page.href}
              href={page.href}
            >
              {page.title}
            </Link>
          ))}
        </div>
        <nav
          aria-label="Main"
          className="hidden items-center text-sm font-medium lg:flex"
        >
          {[{ title: "SpanUI", href: "/" }, ...pages].map(({ title, href }) => (
            <Link
              key={href}
              href={href}
              className="rounded-lg px-2.5 py-1.5 hover:bg-muted"
            >
              {title}
            </Link>
          ))}
        </nav>
        <div className="flex flex-1 items-center gap-2 min-[365px]:gap-3 lg:gap-4">
          <div className="home-search mr-auto md:mr-0 md:ml-auto">
            <DocsSearch {...props} pages={pages} />
          </div>
          <div className="hidden h-4 w-px bg-border md:block" />
          <a
            className="inline-flex items-center gap-1.5 rounded-lg py-1.5 text-xs text-muted-foreground hover:text-foreground"
            href="https://github.com/xvelopers/SpanUI"
            aria-label="SpanUI on GitHub"
          >
            <IconBrandGithub
              size={17}
              className="text-foreground"
              strokeWidth={2.2}
            />{" "}
            GitHub
          </a>
          <div className="h-4 w-px bg-border" />
          <ModeSwitcher />
          <div className="h-4 w-px bg-border" />
          <Link
            href="/docs/installation"
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-primary px-2.5 text-[13px] font-medium text-primary-foreground hover:bg-primary/85"
          >
            <IconPlus size={14} /> New
          </Link>
        </div>
      </div>
    </header>
  )
}

export function HomeFooter() {
  return (
    <footer className="px-6 py-8 text-center text-sm leading-6 text-muted-foreground lg:py-9 [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-foreground">
      Built by <a href="https://github.com/naumanahmed19">Nauman</a> at{" "}
      <a href="https://github.com/xvelopers">Xvelopers</a>. The source code is
      available on <a href="https://github.com/xvelopers/SpanUI">GitHub</a>.
    </footer>
  )
}
