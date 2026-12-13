import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router"
import { DOCS_SIDEBAR_SCROLL_RESTORE_SCRIPT } from "@/lib/docs-sidebar-scroll"
import { ThemeProvider } from "@/components/theme-provider"
import AppLayout from "@/components/app-layout"
import globalStyles from "../globals.css?url"
import typography from "../typeset.css?url"

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "keywords", content: "SpanUI, React, Vue, Components" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#ffffff" },
    ],
    links: [
      { rel: "icon", href: "/spanui.svg" },
      { rel: "stylesheet", href: globalStyles },
      { rel: "stylesheet", href: typography },
    ],
  }),
  component: Outlet,
  shellComponent: Document,
  notFoundComponent: () => (
    <div className="container py-20">
      <h1>Page not found</h1>
      <a href="/docs">Browse SpanUI documentation</a>
    </div>
  ),
})

const applyTheme = `(function(){
 let dark=window.matchMedia("(prefers-color-scheme: dark)").matches
 try{const saved=localStorage.theme;if(saved==="light"||saved==="dark")dark=saved==="dark"}catch{}
 document.documentElement.classList.toggle("dark",dark)
 document.documentElement.style.colorScheme=dark?"dark":"light"
})()`

function Document({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="[--header-height:calc(var(--spacing)*14)] lg:[--header-height:calc(var(--spacing)*16)]"
    >
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
        <script
          dangerouslySetInnerHTML={{
            __html: DOCS_SIDEBAR_SCROLL_RESTORE_SCRIPT,
          }}
        />
      </head>
      <body className="group/body overscroll-none antialiased [--footer-height:calc(var(--spacing)*14)] xl:[--footer-height:calc(var(--spacing)*24)]">
        <ThemeProvider>
          <AppLayout>{children}</AppLayout>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  )
}
