// Shared by the documentation, export generator and MCP server.
// HTML is a component target. Blocks, forms and layout guides use framework adapters.
export const frameworks = {
  react: { label: "React", version: "19", extension: "tsx" },
  vue: { label: "Vue", version: "3.5+", extension: "vue" },
  svelte: { label: "Svelte", version: "5.20+", extension: "svelte" },
  angular: { label: "Angular", version: "20+", extension: "ts" },
  html: { label: "HTML", version: "", extension: "html" },
} as const

export type Framework = keyof typeof frameworks
export const frameworkIds = Object.keys(frameworks) as readonly Framework[]
// Only these frameworks have separate block, layout and form libraries.
export const adapterIds = ["react", "vue"] as const
export const nativeIds = ["svelte", "angular"] as const
export const defaultFramework = "react" as const

export function isAdapter(
  value: unknown
): value is (typeof adapterIds)[number] {
  return adapterIds.some((id) => id === value)
}

export function isFramework(value: unknown): value is Framework {
  return typeof value === "string" && Object.hasOwn(frameworks, value)
}
