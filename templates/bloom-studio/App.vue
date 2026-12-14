<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue"
import { Search, ListChecks, PanelLeft } from "@lucide/vue"
import AppShell from "./ui/layouts/app-shell.vue"
import StudioSidebar from "./StudioSidebar.vue"
import DashboardLayout from "./ui/layouts/dashboard-layout.vue"
import PageHeader from "./ui/layouts/page-header.vue"
import PageContent from "./ui/layouts/page-content.vue"
import Button from "./ui/button.vue"
import Badge from "./StudioBadge.vue"
import Kbd from "./ui/kbd.vue"
import StudioDialog from "./StudioDialog.vue"
import Input from "./ui/input.vue"
import Label from "./ui/label.vue"
import Dashboard from "./Dashboard.vue"
import Projects from "./Projects.vue"
import Detail from "./Detail.vue"
import Teams from "./Teams.vue"
import SearchPage from "./SearchPage.vue"
import WorkspacePage from "./WorkspacePage.vue"
import StudioGuide from "./StudioGuide.vue"
import StudioCalendar from "./StudioCalendar.vue"
import { pages, slug } from "./workspace"
import {
  go,
  panel,
  tasks,
  projects,
  teams,
  selectedTeam,
  makeProject,
} from "./data"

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
const query = ref("")
const results = computed(() =>
  [
    ...pages.map((label) => ({
      label,
      path: slug(label),
    })),
    ...projects.map((d) => ({
      label: d.title + " · " + d.id,
      path: "projects/" + d.id,
    })),
    ...teams.map((t, index) => ({
      label: "Team · " + t.name,
      path: "teams",
      index,
    })),
  ].filter((r) => r.label.toLowerCase().includes(query.value.toLowerCase()))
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
onMounted(() => {
  change()
  window.addEventListener("hashchange", change)
  window.addEventListener("keydown", shortcut)
})
onUnmounted(() => {
  window.removeEventListener("hashchange", change)
  window.removeEventListener("keydown", shortcut)
})
const name = ref("")
function create() {
  if (!name.value.trim()) return
  if (panel.value === "New project") {
    const item = makeProject(name.value.trim(), 113 + projects.length)
    projects.unshift(item)
    go("projects/" + item.id)
  } else {
    teams.unshift({
      name: name.value.trim(),
      description: "",
      members: [],
      age: "just now",
    })
    selectedTeam.value = 0
    go("teams")
  }
  closePanel()
}
function closePanel() {
  panel.value = query.value = name.value = ""
}
function jump(result: { index?: number; path: string }) {
  if (result.index !== undefined) selectedTeam.value = result.index
  go(result.path)
  closePanel()
}
</script>

<template>
  <AppShell>
    <StudioSidebar :section="section" />
    <DashboardLayout scroll="content">
      <PageHeader>
        <Button
          data-shell-toggle=""
          size="icon-sm"
          variant="ghost"
          aria-label="Toggle sidebar"
        >
          <PanelLeft />
        </Button>
        <!-- Keep the project editor's Teleport target mounted across routes. -->
        <div v-show="project" id="trail" class="row grow" data-page-title></div>
        <h1 v-if="!project" class="grow">{{ section }}</h1>
        <template v-if="section === 'Dashboard'">
          <Button
            class="jump"
            variant="outline"
            aria-label="Search or jump to"
            @click="panel = 'Search'"
          >
            <Search />
            <span>Search or jump to...</span>
            <Kbd>⌘ K</Kbd>
          </Button>
          <Button
            class="inbox"
            variant="outline"
            size="icon-lg"
            aria-label="Tasks"
            @click="go('my-tasks?scope=all')"
          >
            <ListChecks />
            <Badge variant="destructive">{{ tasks.length }}</Badge>
          </Button>
        </template>
      </PageHeader>
      <PageContent
        :key="route"
        class="workspace"
        :flush="split"
        :class="{ 'project-view': project }"
      >
        <Detail
          v-if="project"
          :project="project"
          :block="params.get('block') || undefined"
          @save="saveProject"
        />
        <Teams v-else-if="section === 'Teams'" />
        <Projects v-else-if="section === 'Projects'" />
        <SearchPage v-else-if="section === 'Search'" :params="params" />
        <StudioCalendar v-else-if="section === 'Calendar'" />
        <StudioGuide v-else-if="section === 'Studio guide'" :params="params" />
        <Dashboard v-else-if="section === 'Dashboard'" />
        <WorkspacePage v-else :section="section" :params="params" />
      </PageContent>
    </DashboardLayout>
  </AppShell>
  <StudioDialog v-if="panel" :title="panel" @close="closePanel">
    <form v-if="panel.startsWith('New ')" @submit.prevent="create">
      <Label for="name">
        {{ panel === "New team" ? "Team name" : "Project title" }}
      </Label>
      <Input id="name" v-model="name" required autofocus maxlength="70" />
      <Button type="submit" :disabled="!name.trim()">Create</Button>
    </form>
    <template v-else-if="panel === 'Search'">
      <Input
        v-model="query"
        type="search"
        placeholder="Search pages, projects and teams"
        aria-label="Search"
        autofocus
      />
      <div class="results">
        <Button
          v-for="r in results"
          :key="r.label"
          variant="ghost"
          @click="jump(r)"
        >
          {{ r.label }}
        </Button>
        <p v-if="!results.length">No matches found.</p>
      </div>
    </template>
    <div v-else>
      <b>Maya Chen</b>
      <p>Creative director · Bloom Studio</p>
    </div>
  </StudioDialog>
</template>

<style scoped>
.results {
  display: grid;
  overflow: auto;
  max-height: 50vh;
  gap: 2px;
  grid-template-columns: minmax(0, 1fr);
}
#app .results button {
  justify-content: start;
  overflow: hidden;
}
#trail {
  line-height: 16px;
}
#app .jump {
  width: 288px;
  color: var(--soft);
  height: 36px;
  padding: 0 12px;
}
.jump .ui-kbd {
  margin-left: auto;
}
.inbox {
  position: relative;
}
#app .inbox .ui-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #e00000;
  color: white;
  font-size: 10px;
  font-weight: 700;
  height: 20px;
  padding: 0 4px;
}
.workspace {
  container-type: inline-size;
}
.project-view {
  display: flex;
  flex-direction: column;
}
@media (max-width: 850px) {
  #app .jump {
    width: 36px;
  }
  .jump span,
  .jump kbd {
    display: none;
  }
  #trail {
    gap: 4px;
  }
}
@media (max-width: 530px) {
  #trail:has(a) {
    line-height: 20px;
  }
}
</style>
