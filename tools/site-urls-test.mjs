import assert from "node:assert/strict"
import { sitePaths } from "../src/lib/paths.ts"

const base = new URL(process.env.PREVIEW_URL || "http://127.0.0.1:4000").origin
const origin = new URL(process.env.VITE_SITE_URL || base).origin
const get = (path) =>
  fetch(base + path, { redirect: "manual", headers: { accept: "text/html" } })
const robots = await fetch(base + "/robots.txt")
assert.equal(robots.status, 200)
assert.ok(
  (await robots.text())
    .split(/\r?\n/)
    .includes("Sitemap: " + origin + "/sitemap.xml")
)
const sitemap = await fetch(base + "/sitemap.xml")
assert.equal(sitemap.status, 200)
const paths = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(
  ([, href]) => {
    const url = new URL(href)
    assert.equal(url.origin, origin)
    return url.pathname
  }
)
assert.ok(paths.length > 0)
assert.equal(new Set(paths).size, paths.length)
console.log("PASS robots and", paths.length, "unique sitemap URLs at", origin)

const samples = [
  "/",
  "/docs",
  "/docs/components/vue/button",
  "/docs/forms/react",
  "/docs/layouts/vue/grid",
  "/blocks",
  "/blocks/vue/forms",
  "/standalone/react",
  "/standalone/vue/examples",
  "/standalone/react/examples/dashboard",
]
for (const path of process.argv.includes("--all") ? sitePaths() : samples) {
  const res = await get(path)
  assert.equal(res.status, 200, path)
  const pending = res.headers.get("X-Robots-Tag") === "noindex"
  assert.equal(paths.includes(path), !pending, path)
  if (!path.startsWith("/blog/")) assert.equal(pending, false, path)
  const html = await res.text()
  assert.match(html, /<h1[ >]/, path + " missing prerendered heading")
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  assert.ok(canonical, path + " missing canonical")
  assert.equal(new URL(canonical).href, origin + path, path + " canonical")
}
for (const [path, destination] of Object.entries({
  "/themes": "/docs/theming",
  "/docs/components/aria/button": "/docs/components/react/button",
  "/docs/components/button": "/docs/components/react/button",
  "/docs/forms/validation": "/docs/forms/react/validation",
  "/docs/components/vue": "/standalone/vue",
  "/docs/components/sonner": "/docs/components/react/toast",
  "/docs/layouts": "/docs/layouts/react/app-shell",
  "/docs/layouts/vue": "/docs/layouts/vue/app-shell",
  "/docs/forms": "/docs/forms/react",
})) {
  const res = await get(path)
  assert.ok([307, 308].includes(res.status), path)
  assert.equal(
    new URL(res.headers.get("location"), base).pathname,
    destination,
    path
  )
  await res.body?.cancel()
}
for (const path of [
  "/docs/not-a-guide",
  "/docs/forms/vue/bad-route",
  "/docs/components/unknown",
  "/docs/components/vue/unknown",
  "/docs/components/other/button",
  "/docs/hooks/invalid",
]) {
  const res = await get(path)
  assert.equal(res.status, 404, path)
  await res.body?.cancel()
}
console.log("PASS canonical links, legacy redirects and missing documentation")
