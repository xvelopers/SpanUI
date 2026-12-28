import assert from "node:assert/strict"
import { componentIds, standaloneRoute } from "../components/catalog.ts"
import { frameworkIds, isFramework } from "../components/frameworks.ts"
import {
  comparisons,
  components,
  frameworkOf,
  frameworkPath,
  guides,
} from "../components/navigation.ts"
import { blogPaths } from "../src/lib/blog.ts"
import { designs } from "../src/lib/designs.ts"
import { aliases, sitePaths } from "../src/lib/paths.ts"

const paths = new Set(sitePaths())
const redirects = aliases()
assert.deepEqual(
  components.map(({ name }) => name),
  componentIds
)
assert.deepEqual(frameworkIds, ["react", "vue", "svelte", "angular", "html"])
for (const id of ["unknown", "React", "constructor", "__proto__", null]) {
  assert.equal(isFramework(id), false)
  assert.equal(standaloneRoute(["components", id, "button"]), null)
}
assert.equal(standaloneRoute(["components", "react", "constructor"]), null)

for (const name of componentIds) {
  const base = "/docs/components/"
  const legacy = name === "sonner" ? "toast" : name
  assert.equal(redirects.get(base + name), base + "react/" + legacy)
  for (const framework of frameworkIds) {
    assert.deepEqual(standaloneRoute(["components", framework, name]), {
      framework,
      name,
    })
    assert.ok(paths.has(base + framework + "/" + name))
  }
}

// Include the asymmetric block URLs and the hooks/composables routes.
assert.equal(frameworkPath("/blocks/forms", "vue"), "/blocks/vue/forms")
assert.equal(
  frameworkPath("/docs/hooks/use-form", "vue"),
  "/docs/composables/use-form"
)
const shared = new Set([
  "/",
  "/create",
  "/design",
  ...designs.map(({ domain }) => "/design/" + domain),
  "/templates",
  "/blog",
  ...blogPaths.map(({ href }) => href),
  comparisons.modest.href,
  comparisons.overview.href,
  ...guides.map(({ name }) => (name ? "/docs/" + name : "/docs")),
])
for (const path of paths) {
  const current = frameworkOf(path)
  for (const target of frameworkIds) {
    const next = frameworkPath(path, target)
    assert.ok(paths.has(next), path + " links to missing " + next)
    assert.equal(frameworkOf(next), target, next)
    // Shared pages keep their URL. Their alternate docs links open the target gallery.
    if (shared.has(path)) {
      assert.equal(next, "/standalone/" + target, path)
      continue
    }
    if (
      !["react", "vue"].includes(target) &&
      next === "/standalone/" + target &&
      !/^\/standalone\/[^/]+$/.test(path)
    )
      continue
    assert.equal(frameworkPath(next, current), path)
  }
}
console.log("Framework routes verified for", componentIds.length, "components")
