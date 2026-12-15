import { siteConfig } from "./config"

export function articleHead(path: string, title: string, description: string) {
  const head = pageHead(path, title, description)
  return {
    ...head,
    meta: [
      ...head.meta,
      { property: "og:type", content: "article" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: new URL(path, siteConfig.url).href },
      { name: "twitter:card", content: "summary" },
    ],
  }
}

export function pageHead(
  path: string,
  title?: string,
  description = siteConfig.description
) {
  return {
    meta: [
      { title: title ? title + " · SpanUI" : "SpanUI" },
      { name: "description", content: description },
    ],
    links: [{ rel: "canonical", href: new URL(path, siteConfig.url).href }],
  }
}
