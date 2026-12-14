import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import worker from "../scripts/cloudflare.mjs"

const endpoint = "https://spanui.com/mcp"
const env = {
  ASSETS: {
    async fetch(request) {
      const url = new URL(request.url)
      assert.equal(url.origin, "https://spanui.com")
      assert.ok(
        url.pathname.startsWith("/standalone/") || url.pathname === "/llms.txt"
      )
      return new Response(
        await readFile(new URL("../public" + url.pathname, import.meta.url))
      )
    },
  },
  MCP_LIMIT: { limit: ({ key }) => ({ success: key !== "blocked" }) },
}

function post(body, headers = {}) {
  return worker.fetch(
    new Request(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...headers,
      },
      body,
    }),
    env
  )
}

export async function exchange(message) {
  const response = await post(JSON.stringify(message), {
    "MCP-Protocol-Version": "2025-11-25",
  })
  if (!("id" in message)) {
    assert.equal(response.status, 202)
    assert.equal(await response.text(), "")
    return
  }
  assert.equal(response.status, 200)
  assert.equal(response.headers.get("Cache-Control"), "no-store")
  return response.json()
}

const get = await worker.fetch(new Request(endpoint), env)
assert.equal(get.status, 405)
assert.equal(get.headers.get("Allow"), "POST")
for (const [body, headers, status] of [
  ["{}", { Origin: "https://other.example" }, 403],
  ["{}", { "Content-Type": "text/plain" }, 415],
  ["{}", { "CF-Connecting-IP": "blocked" }, 429],
  ["{}", { "MCP-Protocol-Version": "unsupported" }, 400],
  ["x".repeat(65537), {}, 413],
  ["{", {}, 400],
  ["null", {}, 400],
  ["[]", {}, 400],
]) {
  const response = await post(body, headers)
  assert.equal(response.status, status)
  assert.ok((await response.json()).error.code)
}
const ping = { jsonrpc: "2.0", id: "check", method: "ping" }
assert.equal((await exchange(ping)).id, "check")
assert.equal(
  (await post(JSON.stringify({ jsonrpc: "2.0", id: 1, result: {} }))).status,
  202
)
console.log(
  "PASS HTTP methods, origins, request limits, status codes and protocol versions"
)
