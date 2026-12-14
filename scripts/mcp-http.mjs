import { createMcpHandler, versions } from "../tools/mcp-core.mjs"
import { renderIcons } from "../tools/render-icons.mjs"
import catalog from "../tools/fixtures/mcp-worker.json" with { type: "json" }
import index from "../tools/fixtures/mcp-index.json" with { type: "json" }

const maxBytes = 64 * 1024
const noStore = { "Cache-Control": "no-store" }

function failure(status, code, message, headers = {}) {
  return Response.json(
    { jsonrpc: "2.0", id: null, error: { code, message } },
    { status, headers: { ...noStore, ...headers } }
  )
}

// Only the generated public catalog can supply file names. No network fallback.
async function asset(assets, file) {
  const path = file === "../llms.txt" ? "/llms.txt" : "/standalone/" + file
  if (
    !/^\/(?:llms\.txt|standalone\/(?:forms\/(?:single\/)?)?[\w-]+\.(txt|md|json|js))$/.test(
      path
    )
  )
    throw new Error("Unknown catalog asset")
  const response = await assets.fetch(new Request("https://spanui.com" + path))
  if (!response.ok) throw new Error("Catalog asset unavailable")
  return response.text()
}

async function body(request) {
  if (Number(request.headers.get("Content-Length")) > maxBytes) return undefined
  const reader = request.body?.getReader()
  if (!reader) throw new SyntaxError()
  const decoder = new TextDecoder("utf-8", { fatal: true })
  let size = 0
  let text = ""
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return JSON.parse(text + decoder.decode())
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel()
      return undefined
    }
    text += decoder.decode(value, { stream: true })
  }
}

export async function serveMcp(request, env) {
  const origin = request.headers.get("Origin")
  if (origin !== null && origin !== new URL(request.url).origin)
    return failure(403, -32600, "Invalid origin")
  if (request.method !== "POST")
    return failure(
      405,
      -32600,
      "Use MCP over HTTP POST. See https://spanui.com/docs/mcp",
      { Allow: "POST" }
    )
  const { success } = await env.MCP_LIMIT.limit({
    key: request.headers.get("CF-Connecting-IP") || "unknown",
  })
  if (!success)
    return failure(429, -32000, "Rate limit exceeded", { "Retry-After": "60" })
  const type = request.headers
    .get("Content-Type")
    ?.split(";")[0]
    .trim()
    .toLowerCase()
  if (type !== "application/json")
    return failure(415, -32600, "Expected application/json")
  const version = request.headers.get("MCP-Protocol-Version")
  if (version !== null && !versions.includes(version))
    return failure(400, -32600, "Unsupported MCP protocol version")

  let message
  try {
    message = await body(request)
  } catch {
    return failure(400, -32700, "Invalid JSON")
  }
  if (message === undefined) return failure(413, -32600, "Request too large")
  if (
    message?.jsonrpc !== "2.0" ||
    (message.id !== undefined &&
      typeof message.id !== "string" &&
      !Number.isSafeInteger(message.id))
  )
    return failure(400, -32600, "Invalid JSON-RPC request")
  if (
    message.method === undefined &&
    message.id !== undefined &&
    Object.hasOwn(message, "result") !== Object.hasOwn(message, "error")
  )
    return new Response(null, { status: 202, headers: noStore })
  if (
    typeof message.method !== "string" ||
    (message.params !== undefined &&
      (!message.params ||
        typeof message.params !== "object" ||
        Array.isArray(message.params)))
  )
    return failure(400, -32600, "Invalid MCP request")

  // Stateless HTTP calls must never share initialization state or request bindings.
  const handle = createMcpHandler({
    ...catalog,
    stateless: true,
    preview: (file) => asset(env.ASSETS, file),
    loadIndex: () => index,
    iconModule: (framework, names) =>
      renderIcons(framework, names, catalog.registry, catalog.licenses),
  })
  try {
    const result = await handle(message)
    return result === undefined
      ? new Response(null, { status: 202, headers: noStore })
      : Response.json(result, { headers: noStore })
  } catch {
    return Response.json(
      {
        jsonrpc: "2.0",
        id: message.id,
        error: { code: -32603, message: "Cannot read SpanUI catalog" },
      },
      { headers: noStore }
    )
  }
}
