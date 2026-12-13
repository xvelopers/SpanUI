import { notFound } from "@tanstack/react-router"
export function frameworkOfParam(value: string) {
  if (value !== "react" && value !== "vue") throw notFound()
  return value
}
