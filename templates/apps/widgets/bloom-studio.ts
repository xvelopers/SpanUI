import { h } from "vue"
import "./spanui/theme.css"
import { ListChecks, PanelLeft, Search } from "@lucide/vue"
import { observe, register } from "./elements"
import { createRouter } from "./router"
import { go, panel, tasks } from "./data"
import SidebarTrigger from "./spanui/layouts/sidebar-trigger.vue"
import StudioSidebar from "./StudioSidebar.vue"
import StudioPanels from "./StudioPanels.vue"
import Dashboard from "./Dashboard.vue"
import Projects from "./Projects.vue"
import Detail from "./Detail.vue"
import Teams from "./Teams.vue"
import SearchPage from "./SearchPage.vue"
import WorkspacePage from "./WorkspacePage.vue"
import StudioCalendar from "./StudioCalendar.vue"
import StudioGuide from "./StudioGuide.vue"
import "./spanui/components/kbd.vue"

const { route, section, project, params, split, saveProject, connect } =
  createRouter()
function page() {
  return { key: route.value, params: params.value }
}
register({
  sidebar: () => h(StudioSidebar, { section: section.value }),
  dialogs: () => h(StudioPanels),
  toggle: () =>
    h(SidebarTrigger, { "data-shell-toggle": "" }, () => h(PanelLeft)),
  searchIcon: () => h(Search),
  tasksIcon: () => h(ListChecks),
  dashboard: () => h(Dashboard),
  projects: () => h(Projects),
  detail: () =>
    project.value
      ? h(Detail, {
          key: route.value,
          project: project.value,
          block: params.value.get("block") || undefined,
          onSave: saveProject,
        })
      : h("div"),
  teams: () => h(Teams),
  search: () => h(SearchPage, page()),
  calendar: () => h(StudioCalendar),
  guide: () => h(StudioGuide, page()),
  records: () => h(WorkspacePage, { ...page(), section: section.value }),
})
export const studio = {
  ...observe(
    () => ({
      route: route.value,
      title: section.value,
      detail: !!project.value,
      split: split.value,
      tasks: tasks.value.length,
    }),
    connect
  ),
  search() {
    panel.value = "Search"
  },
  tasks() {
    go("my-tasks?scope=all")
  },
}
