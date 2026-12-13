import { useLocation } from "@tanstack/react-router"
import { FrameworkProvider } from "./framework-provider"
import { HomeFooter } from "./home/footer"
import Link from "@/components/site-link"

import { SpanUIHeader } from "@/components/spanui-nav"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const home = useLocation({ select: (location) => location.pathname === "/" })
  return (
    <div
      data-slot="layout"
      className="relative flex min-h-svh flex-col bg-background [--sidebar-width:16rem]"
    >
      <FrameworkProvider>
        <SpanUIHeader />
        <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      </FrameworkProvider>
      {home ? (
        <HomeFooter />
      ) : (
        <footer className="border-t py-6 text-sm text-muted-foreground">
          <div className="container-wrapper flex flex-wrap items-center gap-5 px-6">
            <Link href="/" className="mr-auto font-medium text-foreground">
              SpanUI
            </Link>
            <Link href="/docs/installation">Installation</Link>
            <Link href="/standalone/react">React</Link>
            <Link href="/standalone/vue">Vue</Link>
            <Link href="/docs/mcp">MCP</Link>
          </div>
        </footer>
      )}
    </div>
  )
}
