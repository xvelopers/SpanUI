// Shared by the documentation, export generator and MCP server.
// HTML is a component target. Blocks, forms and layout guides use framework adapters.
export const frameworks = {
  react: { label: "React", version: "19", extension: "tsx" },
  vue: { label: "Vue", version: "3.5+", extension: "vue" },
  html: { label: "HTML", version: "", extension: "html" },
} as const

export type Framework = keyof typeof frameworks
export const frameworkIds = Object.keys(frameworks) as readonly Framework[]
export const adapterIds = frameworkIds.filter((id) => id !== "html")
export const defaultFramework = "react" as const

export function isAdapter(
  value: unknown
): value is (typeof adapterIds)[number] {
  return isFramework(value) && value !== "html"
}

export function isFramework(value: unknown): value is Framework {
  return typeof value === "string" && Object.hasOwn(frameworks, value)
}
