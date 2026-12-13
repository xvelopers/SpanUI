import { isFramework, isAdapter } from "@spanui/frameworks"
import { notFound } from "@tanstack/react-router"
export function frameworkOfParam(value: string) {
  if (!isFramework(value)) throw notFound()
  return value
}

export function adapterOfParam(value: string) {
  if (!isAdapter(value)) throw notFound()
  return value
}
