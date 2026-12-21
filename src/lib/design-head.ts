import { siteConfig } from "./config"
import { designs, type Design } from "./designs"
import { pageHead } from "./head"

const absolute = (path: string) => new URL(path, siteConfig.url).href

// Only the gallery and editorial studies have permanent, public URLs.
export function designHead(study?: Design) {
  const path = study ? "/design/" + study.domain : "/design"
  const title = study
    ? study.name + " design system, colors and typography"
    : "Website design system extractor for colors and fonts"
  const description = study
    ? "Explore a " +
      study.name +
      "-inspired palette with " +
      study.palette[0] +
      ", " +
      study.typeface +
      " typography and spacing. Customize live components or download the theme and DESIGN.md."
    : "Extract colors, fonts, spacing and corner radii from a website URL. Preview and customize components, download a theme or export DESIGN.md."
  const head = pageHead(path, title, description)
  const image = absolute(
    "/design-cards/" + (study?.domain ?? "gallery") + ".png"
  )
  const alt = study
    ? study.name + " design study with six color swatches"
    : "SpanUI website design system extractor"
  const list = study
    ? [
        { name: "SpanUI", url: absolute("/") },
        { name: "Design gallery", url: absolute("/design") },
        { name: study.name + " design system", url: absolute(path) },
      ]
    : designs.map((d) => ({
        name: d.name + " design system",
        url: absolute("/design/" + d.domain),
      }))
  return {
    ...head,
    meta: [
      ...head.meta,
      { property: "og:type", content: study ? "article" : "website" },
      { property: "og:site_name", content: "SpanUI" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: absolute(path) },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: alt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: alt },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": study ? "BreadcrumbList" : "ItemList",
          itemListElement: list.map(({ name, url }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name,
            ...(study ? { item: url } : { url }),
          })),
        }),
      },
    ],
  }
}
