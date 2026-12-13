import { siteConfig } from "./config"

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
