import { componentIds } from "./catalog.ts"
import {
  defaultFramework,
  adapterIds,
  frameworks,
  isFramework,
  type Framework,
} from "./frameworks.ts"

export const components = componentIds.map((name) => ({
  name,
  title: name
    .split("-")
    .map((word) =>
      word === "otp" ? "OTP" : word[0].toUpperCase() + word.slice(1)
    )
    .join(" "),
}))

export const guides = [
  { name: "", title: "Introduction" },
  { name: "installation", title: "Installation" },
  { name: "icons", title: "Icons" },
  { name: "theming", title: "Theming" },
  { name: "mcp", title: "MCP" },
]

export const comparisons = {
  react: {
    href: "/docs/shadcn-without-tailwind",
    title: "React without Tailwind",
  },
  vue: {
    href: "/docs/shadcn-vue-without-tailwind",
    title: "Vue without Tailwind",
  },
  overview: { href: "/compare/shadcn", title: "SpanUI vs shadcn/ui" },
}

export const formTopics = [
  { slug: "", title: "Overview", block: "form-bug-report" },
  { slug: "native", title: "Native forms", block: "form-contact" },
  { slug: "validation", title: "Validation", block: "form-registration" },
  { slug: "state", title: "Form state", block: "form-profile" },
  { slug: "dynamic", title: "Dynamic fields", block: "form-invites" },
  { slug: "multi-step", title: "Multi-step forms", block: "form-onboarding" },
  { slug: "server", title: "Server validation", block: "form-account" },
  { slug: "integrations", title: "Integrations", block: "form-checkout" },
]

export function formsPath(framework: string, slug = "") {
  return "/docs/forms/" + framework + (slug ? "/" + slug : "")
}

export function formLinks(framework: Framework) {
  if (framework === "html") return []
  return formTopics.map(({ title, slug }) => ({
    href: formsPath(framework, slug),
    title: slug === "state" ? frameworks[framework].label + " forms" : title,
  }))
}

export const apiTopics = [
  {
    slug: "use-form",
    title: "useForm",
    module: "use-form",
    example: "block-form-profile",
  },
  {
    slug: "use-field-array",
    title: "useFieldArray",
    module: "field-array",
    example: "block-form-invites",
  },
  {
    slug: "create-form",
    title: "createForm",
    module: "form-validation",
    example: "api-create-form",
  },
  {
    slug: "validators",
    title: "Validators",
    module: "validators",
    example: "block-form-registration",
  },
  {
    slug: "schema-adapter",
    title: "Schema adapters",
    module: "schema-adapter",
    example: "api-schema-adapter",
  },
  {
    slug: "form-persistence",
    title: "persistForm",
    module: "form-persistence",
    example: "api-form-persistence",
  },
] as const
export type ApiTopic = (typeof apiTopics)[number]

export function apiSection(framework: string, slug: string) {
  return slug.startsWith("use-")
    ? framework === "vue"
      ? "Composables"
      : "Hooks"
    : "Utilities"
}
export function apiPath(framework: string, slug: string) {
  const section = apiSection(framework, slug)
  return (
    "/docs/" +
    section.toLowerCase() +
    "/" +
    (section === "Utilities" ? framework + "/" : "") +
    slug
  )
}
export function apiLinks(framework: string) {
  if (framework === "html") return []
  return apiTopics.map((topic) => ({
    ...topic,
    section: apiSection(framework, topic.slug),
    href: apiPath(framework, topic.slug),
  }))
}

export const layouts = [
  {
    slug: "app-shell",
    title: "App Shell",
    name: "AppShell",
    relatedBlock: "layout-01",
  },
  {
    slug: "side-panel-layout",
    title: "Side Panel Layout",
    name: "SidePanelLayout",
    relatedBlock: "layout-02",
  },
  {
    slug: "block-page",
    title: "Movable Blocks",
    name: "BlockPage",
    relatedBlock: "layout-03",
  },
  { slug: "block", title: "Block", name: "Block", relatedBlock: "layout-03" },
  { slug: "stack", title: "Stack", name: "Stack", relatedBlock: "layout-01" },
  {
    slug: "inline",
    title: "Inline",
    name: "Inline",
    relatedBlock: "layout-01",
  },
  { slug: "grid", title: "Grid", name: "Grid", relatedBlock: "layout-01" },
  {
    slug: "container",
    title: "Container",
    name: "Container",
    relatedBlock: "login-01",
  },
  {
    slug: "page-header",
    title: "Page Header",
    name: "PageHeader",
    relatedBlock: "layout-01",
  },
  {
    slug: "page-content",
    title: "Page Content",
    name: "PageContent",
    relatedBlock: "layout-01",
  },
  {
    slug: "auth-layout",
    title: "Auth Layout",
    name: "AuthLayout",
    relatedBlock: "login-02",
  },
  {
    slug: "dashboard-layout",
    title: "Dashboard Layout",
    name: "DashboardLayout",
    relatedBlock: "layout-01",
  },
  {
    slug: "sidebar-layout",
    title: "Sidebar Layout",
    name: "SidebarLayout",
    relatedBlock: "sidebar-01",
  },
  {
    slug: "sidebar-header",
    title: "Sidebar Header",
    name: "SidebarHeader",
    relatedBlock: "sidebar-01",
  },
  {
    slug: "sidebar-content",
    title: "Sidebar Content",
    name: "SidebarContent",
    relatedBlock: "sidebar-01",
  },
  {
    slug: "sidebar-footer",
    title: "Sidebar Footer",
    name: "SidebarFooter",
    relatedBlock: "sidebar-01",
  },
  {
    slug: "sidebar-group",
    title: "Sidebar Group",
    name: "SidebarGroup",
    relatedBlock: "sidebar-01",
  },
  {
    slug: "sidebar-menu-item",
    title: "Sidebar Menu Item",
    name: "SidebarMenuItem",
    relatedBlock: "sidebar-01",
  },
  {
    slug: "metric-card",
    title: "Metric Card",
    name: "MetricCard",
    relatedBlock: "layout-01",
  },
  {
    slug: "chart-panel",
    title: "Chart Panel",
    name: "ChartPanel",
    relatedBlock: "layout-01",
  },
  {
    slug: "sidebar-submenu",
    title: "Sidebar Submenu",
    name: "SidebarSubmenu",
    relatedBlock: "sidebar-02",
  },
] as const
export function layoutLinks(framework: string) {
  if (framework === "html") return []
  return layouts.map((item) => ({
    ...item,
    href: "/docs/layouts/" + framework + "/" + item.slug,
  }))
}
export function partPath(framework: string, id: string) {
  return (
    layoutLinks(framework).find((item) => item.slug === id)?.href ??
    "/docs/components/" + framework + "/" + id
  )
}
export const blockCategories = [
  "Featured",
  "Layouts",
  "Dashboards",
  "Sidebar",
  "Login",
  "Signup",
  "Forms",
  "Tasks",
  "Authentication",
  "Playground",
  "RTL",
  "All",
]

export function blockCategory(name: string) {
  if (name.startsWith("layout-")) return "layouts"
  if (name.startsWith("form-")) return "forms"
  const group = name.replace(/-\d+$/, "")
  return group === "dashboard" ? "dashboards" : group
}

export function blocksPath(framework: Framework, category = "featured") {
  return (
    "/blocks" +
    (framework === defaultFramework ? "" : "/" + framework) +
    (category === "featured" ? "" : "/" + category)
  )
}

const frameworkRoute =
  /^\/(standalone|docs\/(?:components|layouts|forms|utilities))\/([^/]+)(?=\/|$)/

export function frameworkOf(path: string): Framework {
  const comparison = adapterIds.find((id) => comparisons[id].href === path)
  if (comparison) return comparison
  if (path.startsWith("/docs/composables/")) return "vue"
  const id = path.startsWith("/blocks/")
    ? path.split("/")[2]
    : frameworkRoute.exec(path)?.[2]
  return isFramework(id) ? id : defaultFramework
}

export function frameworkPath(path: string, target: Framework) {
  const current = frameworkOf(path)
  if (
    target === "html" &&
    !path.startsWith("/docs/components/") &&
    !/^\/standalone\/[^/]+\/?$/.test(path)
  )
    return "/standalone/html"
  if (
    current !== "html" &&
    target !== "html" &&
    path === comparisons[current].href
  )
    return comparisons[target].href
  const topic = apiLinks(current).find((item) => item.href === path)
  if (topic) return apiPath(target, topic.slug)
  if (path === "/blocks" || path.startsWith("/blocks/")) {
    const category = path.slice(blocksPath(current).length + 1)
    return blocksPath(target, category || "featured")
  }
  const route = frameworkRoute.exec(path)
  if (isFramework(route?.[2]))
    return path.replace(frameworkRoute, "/$1/" + target)
  return "/standalone/" + target
}
