import { serveMcp } from "./mcp-http.mjs"
import { aliases, sitePaths } from "../src/lib/paths.ts"

const redirects = aliases()
const pages = new Set(sitePaths())

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === "www.spanui.com") {
      url.hostname = "spanui.com"
      url.protocol = "https:"
      return Response.redirect(url, 308)
    }
    const path = url.pathname.replace(/\/$/, "") || "/"
    if (path === "/mcp") return serveMcp(request, env)
    const target = redirects.get(path)
    if (target) {
      url.pathname = target
      return Response.redirect(url, 307)
    }

    // Keep component previews at their exact .html URLs alongside page routes.
    if (pages.has(path)) {
      url.pathname = path === "/" ? "/index.html" : path + "/index.html"
    } else if (path === "/favicon.ico") {
      url.pathname = "/spanui.svg"
    }
    return env.ASSETS.fetch(new Request(url, request))
  },
}
