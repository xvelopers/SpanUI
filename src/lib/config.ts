import { siteOrigin } from "./origin"

export const siteConfig = {
  name: "PureUI",
  url: siteOrigin(import.meta.env.VITE_SITE_URL),
  ogImage: "/pureui.svg",
  description:
    "Copy standalone React and Vue components with embedded styles and native browser behavior.",
  navItems: [
    { href: "/docs", label: "Docs" },
    { href: "/standalone/react", label: "Components" },
    { href: "/blocks", label: "Blocks" },
    { href: "/docs/theming", label: "Theming" },
    { href: "/docs/mcp", label: "MCP" },
  ],
}

export const META_THEME_COLORS = {
  light: "#ffffff",
  dark: "#09090b",
}
