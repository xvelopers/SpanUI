import { createInterface } from "node:readline"
import { createMcpHandler } from "./mcp-core.mjs"
import { layoutIds } from "../components/layouts.ts"
import { loadIndex, preview } from "./catalog-files.mjs"
import { registry, iconModule } from "./icons.mjs"
import { blocks } from "./blocks.mjs"
import { pages } from "./pages.mjs"

const handle = createMcpHandler({
  layoutIds,
  loadIndex,
  preview,
  registry,
  iconModule,
  blocks,
  pages,
})

const lines = createInterface({ input: process.stdin, crlfDelay: Infinity })
for await (const line of lines) {
  let request
  try {
    request = JSON.parse(line)
    const result = await handle(request)
    if (result) process.stdout.write(JSON.stringify(result) + "\n")
  } catch {
    const error = request
      ? { code: -32603, message: "Cannot read component" }
      : { code: -32700, message: "Parse error" }
    process.stdout.write(
      JSON.stringify({ jsonrpc: "2.0", id: request?.id ?? null, error }) + "\n"
    )
  }
}
