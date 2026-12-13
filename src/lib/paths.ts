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
    ...Object.values(comparisons).map(({ href }) => href),
    ...guides.map(({ name }) => (name ? "/docs/" + name : "/docs")),
  ]
  for (const framework of ["react", "vue"]) {
    const prefix = "/standalone/" + framework
    paths.push(
      ...blockCategories.map((label) =>
        blocksPath(framework, label.toLowerCase())
      )
    )
    paths.push(
      ...layoutLinks(framework).map((link) => link.href),
      ...apiLinks(framework).map((link) => link.href),
      ...formLinks(framework).map((link) => link.href),
      prefix,
      prefix + "/examples",
      ...["dashboard", "tasks", "authentication", "playground", "rtl"].map(
        (name) => prefix + "/examples/" + name
      )
    )
    paths.push(
      ...components.map(
        ({ name }) => "/docs/components/" + framework + "/" + name
      )
    )
  }
  return paths
}

export function aliases() {
  const redirects = new Map([
    ["/docs/layouts", layoutLinks("react")[0].href],
    ["/docs/components", "/standalone/react"],
    ["/components", "/standalone/react"],
    ["/standalone", "/standalone/react"],
    ["/examples", "/standalone/react/examples"],
    ["/themes", "/docs/theming"],
    ["/colors", "/docs/theming"],
  ])
  for (const fw of ["react", "vue"]) {
    redirects.set("/docs/components/" + fw, "/standalone/" + fw)
    redirects.set("/docs/layouts/" + fw, layoutLinks(fw)[0].href)
  }
  for (const { name } of components) {
    const target = "/docs/components/react/" + name
    redirects.set("/docs/components/" + name, target)
    for (const legacy of ["base", "aria", "radix"])
      redirects.set("/docs/components/" + legacy + "/" + name, target)
  }
  redirects.set("/docs/components/sonner", "/docs/components/react/toast")
  for (const { slug } of formTopics)
    redirects.set(
      "/docs/forms" + (slug ? "/" + slug : ""),
      formsPath("react", slug)
    )
  for (const path of sitePaths())
    if (path.startsWith("/standalone/react/examples/"))
      redirects.set(path.slice("/standalone/react".length), path)
  return redirects
}
