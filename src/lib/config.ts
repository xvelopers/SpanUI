import { siteOrigin } from "./origin"

export const siteConfig = {
  name: "SpanUI",
  url: siteOrigin(
    import.meta.env.VITE_SITE_URL ||
      (import.meta.env.DEV ? "http://127.0.0.1:4000" : undefined)
  ),
  ogImage: "/spanui.svg",
  description:
    "Copy standalone React, Vue, Svelte, Angular and HTML components with embedded styles and native browser behavior.",
  navItems: [
    { href: "/docs", label: "Docs" },
    { href: "/standalone/react", label: "Components" },
    { href: "/blocks", label: "Blocks" },
    { href: "/docs/theming", label: "Theming" },
    { href: "/docs/mcp", label: "MCP" },
    { href: "/blog", label: "Blog" },
  ],
}

export const META_THEME_COLORS = {
  light: "#ffffff",
  dark: "#09090b",
}
