export const layouts = [
  {
    slug: "app-shell",
    title: "App Shell",
    name: "AppShell",
    relatedBlock: "layout-01",
  },
  {
    slug: "split-layout",
    title: "Split Layout",
    name: "SplitLayout",
    relatedBlock: "layout-02",
  },
  {
    slug: "block-page",
    title: "Block Page",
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
    slug: "sidebar-provider",
    title: "Sidebar Provider",
    name: "SidebarProvider",
    relatedBlock: "sidebar-07",
  },
  {
    slug: "sidebar-trigger",
    title: "Sidebar Trigger",
    name: "SidebarTrigger",
    relatedBlock: "sidebar-07",
  },
  {
    slug: "sidebar-close",
    title: "Sidebar Close",
    name: "SidebarClose",
    relatedBlock: "sidebar-07",
  },
  {
    slug: "sidebar-rail",
    title: "Sidebar Rail",
    name: "SidebarRail",
    relatedBlock: "sidebar-07",
  },
  {
    slug: "sidebar-inset",
    title: "Sidebar Inset",
    name: "SidebarInset",
    relatedBlock: "sidebar-07",
  },
  {
    slug: "sidebar-menu",
    title: "Sidebar Menu",
    name: "SidebarMenu",
    relatedBlock: "sidebar-07",
  },
  {
    slug: "sidebar-menu-button",
    title: "Sidebar Menu Button",
    name: "SidebarMenuButton",
    relatedBlock: "sidebar-07",
  },
  {
    slug: "sidebar-menu-sub",
    title: "Sidebar Menu Sub",
    name: "SidebarMenuSub",
    relatedBlock: "sidebar-07",
  },
  {
    slug: "sidebar-group-label",
    title: "Sidebar Group Label",
    name: "SidebarGroupLabel",
    relatedBlock: "sidebar-07",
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

export const layoutIds: readonly string[] = layouts.map(({ slug }) => slug)

// Widgets keep their existing guide URLs and get_layout IDs.
export const dashboardWidgetIds = ["chart-panel", "metric-card"] as const
export function isDashboardWidget(id: string) {
  return dashboardWidgetIds.some((slug) => slug === id)
}

// Layouts and dashboard widgets share component dependencies.
export function splitFile(id: string) {
  return (layoutIds.includes(id) ? "layouts/" : "components/") + id
}

// Preserve old projects configured before split folders became the default.
export function uiFile(file: string) {
  const id = file.split(".")[0]
  return layoutIds.includes(id) && !isDashboardWidget(id)
    ? "layouts/" + file
    : file
}

export function projectSuffix(id: string) {
  return layoutIds.includes(id) ? "-modular.txt" : "-project.txt"
}

export function projectFile(file: string) {
  // Form helpers stay beside the entry point. Icons are shared by all UI files.
  if (file.endsWith(".ts") && file !== "icons.ts") return file
  const id = file.split(".")[0]
  return (
    "spanui/" + (id === "icons" ? file : splitFile(id) + file.slice(id.length))
  )
}
