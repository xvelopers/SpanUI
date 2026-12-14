import { useSiteAnalytics } from "./site-analytics"
import { frameworkIds, frameworks } from "@spanui/frameworks"
import { Container } from "@/generated/layouts/container"
import { useLocation } from "@tanstack/react-router"
import { FrameworkProvider } from "./framework-provider"
import { HomeFooter } from "./home/footer"
import { SpanUILogo } from "./spanui-logo"
import Link from "@/components/site-link"

import { SpanUIHeader } from "@/components/spanui-nav"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const path = useLocation({ select: (location) => location.pathname })
  const { settings, notice } = useSiteAnalytics()
  return (
    <div data-slot="layout" className="site-shell">
      <FrameworkProvider>
        <SpanUIHeader />
        <main className="site-main">{children}</main>
      </FrameworkProvider>
      {notice}
      {path === "/create" ? (
        settings
      ) : path === "/" ? (
        <HomeFooter>{settings}</HomeFooter>
      ) : (
        <footer className="site-footer">
          <Container size="full" className="footer-links">
            <Link href="/" className="footer-brand">
              <SpanUILogo />
            </Link>
            <Link href="/docs/installation">Installation</Link>
            {frameworkIds.map((id) => (
              <Link key={id} href={"/standalone/" + id}>
                {frameworks[id].label}
              </Link>
            ))}
            <Link href="/docs/mcp">MCP</Link>
            {settings}
          </Container>
        </footer>
      )}
    </div>
  )
}
