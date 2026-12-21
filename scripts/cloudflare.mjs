import { serveMcp } from "./mcp-http.mjs"
import { designApi } from "./design-api.mjs"
import { aliases, sitePaths } from "../src/lib/paths.ts"

import {
  indexingPath,
  isArticle,
  noIndex,
  sitemapXml,
} from "../src/lib/blog-indexing.ts"
import { siteOrigin } from "../src/lib/origin.ts"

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
    if (path === "/api/extract-theme") return designApi(request, fetch, env.DESIGN_LIMIT)
    const target = redirects.get(path)
    if (target) {
      url.pathname = target
      return Response.redirect(url, 307)
    }

    const canonical = indexingPath(path)
    const sitemap = canonical === "/sitemap.xml"
    const scheduled = sitemap || canonical === "/blog" || isArticle(canonical)
    const schedule = scheduled
      ? await env.BLOG_SCHEDULE.getByName("spanui").getSchedule()
      : {}
    const now = Date.now()
    if (sitemap) {
      return new Response(
        request.method === "HEAD"
          ? null
          : sitemapXml(pages, siteOrigin(env.VITE_SITE_URL), schedule, now),
        {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "no-store",
          },
        }
      )
    }

    // Keep component previews at their exact .html URLs alongside page routes.
    if (pages.has(path)) {
      url.pathname = path === "/" ? "/index.html" : path + "/index.html"
    } else if (path === "/favicon.ico") {
      url.pathname = "/spanui.svg"
    }
    const response = await env.ASSETS.fetch(new Request(url, request))
    if (!noIndex(canonical, schedule, now)) return response
    const result = new Response(response.body, response)
    result.headers.set("X-Robots-Tag", "noindex")
    result.headers.set("Cache-Control", "no-store")
    return result
  },
}
