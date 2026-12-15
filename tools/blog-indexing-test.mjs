import assert from "node:assert/strict"
import { mock } from "node:test"
import worker from "../scripts/cloudflare.mjs"
import { blogPaths } from "../src/lib/blog.ts"
import { extendSchedule } from "../src/lib/blog-indexing.ts"
import { sitePaths } from "../src/lib/paths.ts"

const start = Date.UTC(2026, 11, 15, 14)
const step = 48 * 60 * 60 * 1000
const paths = blogPaths.map(({ href }) => href)
const all = sitePaths()
const schedule = extendSchedule({}, start)
const existing = all.filter((path) => !paths.includes(path))
const env = {
  BLOG_SCHEDULE: {
    getByName(name) {
      assert.equal(name, "spanui")
      return { getSchedule: async () => schedule }
    },
  },
  ASSETS: {
    async fetch(request) {
      return new Response(
        request.method === "HEAD" ? null : new URL(request.url).pathname
      )
    },
  },
}

const get = (path, method = "GET") =>
  worker.fetch(new Request("https://spanui.com" + path, { method }), env)
const now = mock.method(Date, "now", () => start)
try {
  assert.deepEqual(
    extendSchedule(schedule, start + step * 4, paths.toReversed()),
    schedule
  )
  const future = extendSchedule(schedule, start + step, [
    "/blog/another",
    ...paths,
  ])
  assert.equal(future["/blog/another"], start + (paths.length + 1) * step)
  const later = start + step * (paths.length + 4)
  const next = extendSchedule(schedule, later, ["/blog/new", "/blog/next"])
  assert.equal(next["/blog/new"], later)
  assert.equal(next["/blog/next"], later + step)

  for (let i = 0; i <= paths.length; i++) {
    now.mock.mockImplementation(() => start + step * i)
    const xml = await get("/sitemap.xml")
    assert.equal(xml.headers.get("Cache-Control"), "no-store")
    const urls = [...(await xml.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(
      ([, href]) => new URL(href).pathname
    )
    assert.deepEqual(urls.sort(), [...existing, ...paths.slice(0, i)].sort())
    for (const [index, path] of paths.entries()) {
      const result = await get(path)
      assert.equal(result.status, 200)
      assert.equal(await result.text(), path + "/index.html")
      assert.equal(
        result.headers.get("X-Robots-Tag"),
        index < i ? null : "noindex"
      )
    }
    if (i === paths.length) break
    now.mock.mockImplementation(() => start + step * (i + 1) - 1)
    for (const suffix of ["/", "?ref=preview", "/index.html"]) {
      const pending = await get(paths[i] + suffix, "HEAD")
      assert.equal(pending.headers.get("X-Robots-Tag"), "noindex")
      assert.equal(pending.headers.get("Cache-Control"), "no-store")
    }
    assert(
      !(await (await get("/sitemap.xml")).text()).includes(paths[i] + "</loc>")
    )
  }
  for (const path of [
    "/blog",
    "/docs/components/angular/button",
    "/docs/components/svelte/button",
    "/compare/shadcn",
    "/docs/shadcn-without-tailwind",
  ]) {
    assert.equal((await get(path)).headers.get("X-Robots-Tag"), null, path)
  }
  assert.equal(
    (await get("/standalone/blog-lanes.html")).headers.get("X-Robots-Tag"),
    "noindex"
  )
  assert.equal(await (await get("/sitemap.xml", "HEAD")).text(), "")
  console.log(
    "PASS",
    paths.length,
    "48-hour blog releases, persistent order, direct files, headers and sitemap"
  )
} finally {
  now.mock.restore()
}
