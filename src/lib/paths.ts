import { blogPaths } from "./blog.ts"
import { designs } from "./designs.ts"
import {
  frameworkIds,
  defaultFramework,
  isAdapter,
} from "../../components/frameworks.ts"
import {
  blockCategories,
  blocksPath,
  components,
  comparisons,
  guides,
  formLinks,
  formTopics,
  formsPath,
  apiLinks,
  layoutLinks,
} from "../../components/navigation.ts"

export function sitePaths() {
  const paths = [
    "/",
    "/create",
    "/design",
    ...designs.map(({domain})=>"/design/"+domain),
    "/templates",
    "/blog",
    ...blogPaths.map(({href})=>href),
    ...Object.values(comparisons).map(({ href }) => href),
    ...guides.map(({ name }) => (name ? "/docs/" + name : "/docs")),
  ]
  for (const framework of frameworkIds) {
    const prefix = "/standalone/" + framework
    if (isAdapter(framework)) {
      paths.push(
        ...blockCategories.map((label) =>
          blocksPath(framework, label.toLowerCase())
        )
      )
      paths.push(
        ...layoutLinks(framework).map((link) => link.href),
        ...apiLinks(framework).map((link) => link.href),
        ...formLinks(framework).map((link) => link.href),
        ...["dashboard", "tasks", "authentication", "playground", "rtl"].map(
          (name) => prefix + "/examples/" + name
        )
      )
    }
    paths.push(
      prefix,
      prefix + "/examples",
      ...components.map(
        ({ name }) => "/docs/components/" + framework + "/" + name
      )
    )
  }
  return paths
}

export function aliases() {
  const gallery = "/standalone/" + defaultFramework
  const redirects = new Map([
    ["/docs/layouts", layoutLinks(defaultFramework)[0].href],
    ["/docs/components", gallery],
    ["/components", gallery],
    ["/standalone", gallery],
    ["/examples", gallery + "/examples"],
    ["/themes", "/docs/theming"],
    ["/colors", "/docs/theming"],
  ])
  for (const fw of frameworkIds) {
    redirects.set("/docs/components/" + fw, "/standalone/" + fw)
    if (isAdapter(fw)) {
      redirects.set("/docs/layouts/" + fw, layoutLinks(fw)[0].href)
      redirects.set(
        "/docs/layouts/" + fw + "/side-panel-layout",
        "/docs/layouts/" + fw + "/split-layout"
      )
    }
  }
  for (const { name } of components) {
    const target = "/docs/components/" + defaultFramework + "/" + name
    redirects.set("/docs/components/" + name, target)
    for (const legacy of ["base", "aria", "radix"])
      redirects.set("/docs/components/" + legacy + "/" + name, target)
  }
  redirects.set(
    "/docs/components/sonner",
    "/docs/components/" + defaultFramework + "/toast"
  )
  for (const { slug } of formTopics)
    redirects.set(
      "/docs/forms" + (slug ? "/" + slug : ""),
      formsPath(defaultFramework, slug)
    )
  for (const path of sitePaths())
    if (path.startsWith(gallery + "/examples/"))
      redirects.set(path.slice(gallery.length), path)
  return redirects
}
