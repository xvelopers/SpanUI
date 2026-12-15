import { computed, ref } from "vue"
import { pages, slug } from "./workspace"
import { panel, projects, makeProject } from "./data"

export function createRouter() {
  const route = ref(location.hash)
  const path = computed(() => route.value.split("?")[0].slice(2))
  const params = computed(() => new URLSearchParams(route.value.split("?")[1]))
  const project = computed(() =>
    projects.find((d) => path.value === "projects/" + d.id)
  )
  const section = computed(() =>
    project.value
      ? "Projects"
      : (pages.find((p) => slug(p) === path.value) ?? "Dashboard")
  )
  const split = computed(
    () =>
      !!project.value ||
      ["Search", "Teams", "Calendar", "Studio guide"].includes(section.value)
  )
  function saveProject(updated: ReturnType<typeof makeProject>) {
    if (!project.value) return
    Object.assign(project.value, updated)
    document.title = updated.title + " · Bloom Studio"
  }
  function change() {
    route.value = location.hash
    document.title = (project.value?.title ?? section.value) + " · Bloom Studio"
  }
  function shortcut(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault()
      panel.value = "Search"
    }
  }
  function connect() {
    change()
    window.addEventListener("hashchange", change)
    window.addEventListener("keydown", shortcut)
    return () => {
      window.removeEventListener("hashchange", change)
      window.removeEventListener("keydown", shortcut)
    }
  }
  return { route, section, project, params, split, saveProject, connect }
}
