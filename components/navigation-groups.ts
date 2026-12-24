import { components, layouts } from "./navigation"
import { dashboardWidgetIds } from "./layouts"

const componentCategories: Record<string, string[]> = {
  Actions: ["button", "button-group", "toggle", "toggle-group"],
  "Form Controls": [
    "checkbox",
    "color-picker",
    "field",
    "input",
    "input-group",
    "input-otp",
    "label",
    "number-field",
    "questionnaire",
    "radio-group",
    "slider",
    "switch",
    "textarea",
  ],
  Selection: [
    "combobox",
    "multi-select",
    "native-select",
    "segmented-control",
    "select",
    "tags-input",
  ],
  "Date & Time": ["calendar", "date-picker", "range-calendar"],
  "Data Display": [
    "avatar",
    "badge",
    "card",
    "carousel",
    "chart",
    "data-table",
    "item",
    "table",
  ],
  Navigation: [
    "breadcrumb",
    "command",
    "menubar",
    "navigation-menu",
    "pagination",
    "sidebar",
    "stepper",
    "tabs",
  ],
  Overlays: [
    "alert-dialog",
    "context-menu",
    "dialog",
    "drawer",
    "dropdown-menu",
    "hover-card",
    "popover",
    "sheet",
    "tooltip",
  ],
  Feedback: [
    "alert",
    "empty",
    "progress",
    "skeleton",
    "sonner",
    "spinner",
    "toast",
  ],
  "Layout & Structure": [
    "accordion",
    "aspect-ratio",
    "collapsible",
    "resizable",
    "scroll-area",
    "separator",
  ],
  "Messaging & AI": [
    "attachment",
    "bubble",
    "marker",
    "message",
    "message-scroller",
    "trace",
  ],
  Utilities: ["code-block", "direction", "kbd", "typography"],
}

const layoutCategories = {
  "Page Layouts": [
    "app-shell",
    "auth-layout",
    "dashboard-layout",
    "split-layout",
  ],
  "Layout Basics": ["container", "grid", "inline", "stack"],
  "Page Sections": ["block", "block-page", "page-content", "page-header"],
  Sidebars: [
    "sidebar-provider",
    "sidebar-trigger",
    "sidebar-close",
    "sidebar-rail",
    "sidebar-inset",
    "sidebar-menu",
    "sidebar-menu-button",
    "sidebar-menu-sub",
    "sidebar-group-label",
    "sidebar-layout",
    "sidebar-header",
    "sidebar-content",
    "sidebar-footer",
    "sidebar-group",
    "sidebar-menu-item",
    "sidebar-submenu",
  ],
  "Dashboard Widgets": [...dashboardWidgetIds],
} satisfies Record<string, (typeof layouts)[number]["slug"][]>

export type NavItem = { name: string; title: string }

function groupItems(
  items: NavItem[],
  categories: Record<string, string[]>,
  families: string[] = []
) {
  // Only explicit families have parts. Input Group and Input OTP, for
  // example, are independent components.
  const roots = items
    .filter(
      ({ name }) => !families.some((parent) => name.startsWith(parent + "-"))
    )
    .map((item) => ({
      ...item,
      parts: families.includes(item.name)
        ? items.filter(({ name }) => name.startsWith(item.name + "-"))
        : [],
    }))
  const groups = Object.entries(categories).map(([title, ids]) => ({
    title,
    items: roots.filter((item) => ids.includes(item.name)),
  }))
  // Keep new pages discoverable before they have a category.
  const assigned = new Set(Object.values(categories).flat())
  const other = roots.filter((item) => !assigned.has(item.name))
  if (other.length) groups.push({ title: "Other", items: other })
  return { items, groups }
}

export const navigationSections = {
  components: {
    title: "Components",
    orderLabel: "Component order",
    ...groupItems(components, componentCategories, [
      "card",
      "dropdown-menu",
      "field",
      "input-otp",
    ]),
  },
  layouts: {
    title: "Layouts",
    orderLabel: "Layout order",
    ...groupItems(
      layouts
        .map(({ slug, title }) => ({ name: slug, title }))
        .sort((a, b) => a.title.localeCompare(b.title, "en")),
      layoutCategories
    ),
  },
}
