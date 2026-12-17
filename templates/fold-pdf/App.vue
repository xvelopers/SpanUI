<script setup lang="ts">
import { onMounted, onUnmounted } from "vue"
import { ArrowLeft, Plus } from "@lucide/vue"
import AppShell from "./spanui/layouts/app-shell.vue"
import DashboardLayout from "./spanui/layouts/dashboard-layout.vue"
import PageContent from "./spanui/layouts/page-content.vue"
import Button from "./spanui/components/button.vue"
import TitleBar from "./TitleBar.vue"
import WorkspaceRail from "./WorkspaceRail.vue"
import Welcome from "./Welcome.vue"
import Discover from "./Discover.vue"
import WorkspaceDialog from "./WorkspaceDialog.vue"
import CommandPalette from "./CommandPalette.vue"
import NewDocument from "./NewDocument.vue"
import ToolPage from "./ToolPage.vue"
import DocumentView from "./DocumentView.vue"
import SettingsPage from "./SettingsPage.vue"
import { preferences } from "./preferences"
import { createWorkspace } from "./workspace"
const {
  overlay,
  discover,
  dialog,
  current,
  recent,
  file,
  draft,
  showTools,
  editing,
  returnTo,
  theme,
  queue,
  picker,
  folder,
  tool,
  documentName,
  heading,
  panels,
  go,
  action,
  choose,
  open,
  create,
  resume,
  select,
  picked,
  connect,
} = createWorkspace()
let disconnect: () => void
onMounted(() => {
  disconnect = connect()
})
onUnmounted(() => disconnect())
</script>
<template>
  <AppShell
    class="workspace"
    :data-theme="preferences.theme.toLowerCase()"
    :style="theme"
    @dragover.prevent
    @drop.prevent="
      select($event.dataTransfer?.files ?? null, tool ? 'tool' : 'open')
    "
  >
    <WorkspaceRail
      :active="
        editing && showTools
          ? 'editor'
          : current === 'settings'
            ? 'settings'
            : ''
      "
      @action="action"
    />
    <TitleBar
      :discover="discover"
      @action="action"
      @toggle="discover = !discover"
    />
    <div class="body">
      <DashboardLayout
        scroll="content"
        class="surface"
        :inert="overlay && discover"
      >
        <header v-if="!editing" class="row strip">
          <Button
            v-if="heading"
            size="icon-sm"
            variant="ghost"
            :aria-label="
              current === 'settings' ? 'Back from settings' : 'Back to start'
            "
            @click="go(current === 'settings' ? returnTo : 'home')"
            ><ArrowLeft
          /></Button>
          <strong v-if="heading" class="truncate">{{ heading }}</strong>
          <Button
            v-else
            size="icon-sm"
            variant="ghost"
            aria-label="Open a PDF"
            @click="action('open')"
            ><Plus
          /></Button>
          <Button
            v-if="
              draft && (current !== 'view' || file) && current !== 'settings'
            "
            variant="outline"
            size="sm"
            class="resume"
            @click="resume"
            >Resume draft</Button
          >
        </header>
        <PageContent :key="current" flush>
          <SettingsPage
            v-if="current === 'settings'"
            :recent="recent.length"
            @clear="recent = []"
            @toggle="discover = !discover"
          />
          <NewDocument v-else-if="current === 'new'" @create="create" />
          <ToolPage
            v-else-if="tool"
            :tool="tool"
            :files="queue"
            @choose="choose('tool')"
            @update="queue = $event"
            @open="open"
          />
          <DocumentView
            v-else-if="editing || (current === 'view' && documentName)"
            :key="editing ? 'draft' : 'viewer'"
            :file="editing ? undefined : file"
            v-model:tools="showTools"
            :draft="draft"
            @home="go('home')"
            @edit="go('editor')"
            @settings="go('settings')"
          />
          <Welcome v-else :recent="recent" @action="action" @open="open" />
        </PageContent>
      </DashboardLayout>
      <div
        v-if="overlay && discover"
        class="scrim"
        @click="discover = false"
      ></div>
      <Discover v-if="discover" @action="action" @close="discover = false" />
    </div>
    <input ref="picker" hidden type="file" multiple @change="picked" />
    <input
      ref="folder"
      hidden
      type="file"
      multiple
      webkitdirectory
      @change="picked"
    />
    <CommandPalette
      v-if="dialog === panels.commands"
      @action="action"
      @close="dialog = ''"
    />
    <WorkspaceDialog
      v-else-if="dialog"
      :key="dialog"
      :title="dialog"
      :recent="recent"
      @close="dialog = ''"
      @action="action"
      @open="open"
    />
  </AppShell>
</template>
<style scoped src="./shell.css"></style>
