import { createIsomorphicFn } from "@tanstack/react-start"
import { readFile } from "node:fs/promises"

// Prerender from generated files. Client navigation reads the exact same public assets.
export const readFileFromRoot = createIsomorphicFn()
  .server(async (path: string) => readFile(path, "utf8"))
  .client(async (path: string) => {
    const response = await fetch(path.slice("public".length))
    if (!response.ok) throw new Error("Missing generated file " + path)
    return response.text()
  })
