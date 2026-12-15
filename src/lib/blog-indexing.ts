import { blogPaths } from "./blog.ts"

const interval = 48 * 60 * 60 * 1000
const articles = new Set<string>(blogPaths.map(({ href }) => href))
type Schedule = Record<string, number>

// Dates belong to URLs, not their current position in the featured-post list.
export function extendSchedule(
  existing: Schedule,
  now: number,
  paths: Iterable<string> = articles
): Schedule {
  const schedule = { ...existing }
  let next = Math.max(now, Math.max(...Object.values(existing)) + interval)
  if (!Object.keys(existing).length) next = now + interval
  for (const path of paths) {
    if (path in schedule) continue
    schedule[path] = next
    next += interval
  }
  return schedule
}

export function indexingPath(path: string) {
  // Static asset requests can also reach the prerendered file directly.
  try {
    path = decodeURIComponent(path)
  } catch {
    return path
  }
  return path.replace(/\/{2,}/g, "/").replace(/\/(?:index\.html)?$/, "") || "/"
}

export function isArticle(path: string) {
  return articles.has(path)
}

export function noIndex(path: string, schedule: Schedule, now: number) {
  if (path.startsWith("/standalone/blog-") && path.endsWith(".html"))
    return true
  return isArticle(path) && !(schedule[path] <= now)
}

export function sitemapXml(
  pages: Iterable<string>,
  origin: string,
  schedule: Schedule,
  now: number
) {
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    Array.from(pages)
      .filter((path) => !noIndex(path, schedule, now))
      .map((path) => "<url><loc>" + origin + path + "</loc></url>")
      .join("\n") +
    "\n</urlset>\n"
  )
}
