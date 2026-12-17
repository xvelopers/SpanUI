<script setup lang="ts">
import { onMounted, onUnmounted } from "vue"
import { Search, ListChecks, PanelLeft } from "@lucide/vue"
import AppShell from "./spanui/layouts/app-shell.vue"
import StudioSidebar from "./StudioSidebar.vue"
import DashboardLayout from "./spanui/layouts/dashboard-layout.vue"
import PageHeader from "./spanui/layouts/page-header.vue"
import PageContent from "./spanui/layouts/page-content.vue"
import Button from "./spanui/components/button.vue"
import Badge from "./StudioBadge.vue"
import Kbd from "./spanui/components/kbd.vue"
import StudioPanels from "./StudioPanels.vue"
import Dashboard from "./Dashboard.vue"
import Projects from "./Projects.vue"
import Detail from "./Detail.vue"
import Teams from "./Teams.vue"
import SearchPage from "./SearchPage.vue"
import WorkspacePage from "./WorkspacePage.vue"
import StudioGuide from "./StudioGuide.vue"
import StudioCalendar from "./StudioCalendar.vue"
import { go, panel, tasks } from "./data"
import { createRouter } from "./router"
const { route, section, project, params, split, saveProject, connect } =
  createRouter()
let disconnect: () => void
onMounted(() => {
  disconnect = connect()
})
onUnmounted(() => disconnect())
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
  <StudioPanels />
</template>

<style scoped src="./shell.css"></style>
