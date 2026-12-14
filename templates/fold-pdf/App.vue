<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from "vue"
import { ArrowLeft, Plus } from "@lucide/vue"
import AppShell from "./ui/layouts/app-shell.vue"
import DashboardLayout from "./ui/layouts/dashboard-layout.vue"
import PageContent from "./ui/layouts/page-content.vue"
import Button from "./ui/button.vue"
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
import { preferences, accents } from "./preferences"
import { tools, type Draft } from "./data"

const narrow = matchMedia("(max-width: 999px)")
const overlay = ref(narrow.matches)
const discover = ref(!overlay.value)
const dialog = ref("")
const current = ref(location.hash.slice(2))
const recent = shallowRef<File[]>([])
const file = shallowRef<File>()
const draft = ref<Draft>()
const showTools = ref(false)
const editing = computed(
  () =>
    current.value === "editor" ||
    (current.value === "view" && !file.value && !!draft.value)
)
const returnTo = ref("home")
watch(
  current,
  (route, previous) => {
    if (route === "settings") returnTo.value = previous || "home"
    if (route === "editor") {
      draft.value ??= { name: "Untitled", ratio: 8.5 / 11, pages: [""] }
      showTools.value = true
    }
  },
  { immediate: true }
)
const theme = computed(() => {
  const dark = preferences.theme === "Dark"
  const color =
    dark && preferences.color === accents.Black ? "#f5f5f5" : preferences.color
  return {
    "--primary": color,
    "--primary-foreground": [
      "#f5f5f5",
      accents.Orange,
      accents.Yellow,
    ].includes(color)
      ? "#171717"
      : "white",
    "--field": preferences.skin === "Blue" ? "#dceaff" : "#f2f2f2",
  }
})
const queue = shallowRef<File[]>([])
const picker = ref<HTMLInputElement>()
const folder = ref<HTMLInputElement>()
const tool = computed(() => tools.find((item) => item.id === current.value))
const documentName = computed(
  () => file.value?.name || (draft.value ? draft.value.name + ".pdf" : "")
)
const heading = computed(() => {
  if (current.value === "settings") return "Settings"
  if (current.value === "new") return "New from template"
  if (current.value === "view") return documentName.value
  return tool.value?.id === "organize" ? "Organize pages" : tool.value?.name
})
const formats = computed(() =>
  tool.value?.id === "images"
    ? ".png,.jpg,.jpeg"
    : tool.value?.id === "text"
      ? ".docx,.txt"
      : ".pdf"
)
const panels: Record<string, string> = {
  commands: "Command palette",
  recent: "Recent files",
  support: "Support FoldPDF",
  help: "Workspace help",
}

function resize() {
  overlay.value = narrow.matches
  discover.value = !overlay.value
}
function sync() {
  current.value = location.hash.slice(2)
  if (overlay.value) discover.value = false
  dialog.value = ""
}
function go(id: string) {
  location.hash = "/" + id
  sync()
}
function action(id: string) {
  dialog.value = ""
  if (id === "discover") {
    discover.value = !discover.value
    return
  }
  if (overlay.value) discover.value = false
  if (id === "editor" && editing.value) {
    showTools.value = !showTools.value
    return
  }
  if (panels[id]) dialog.value = panels[id]
  else if (id === "open") choose("open")
  else if (id === "folder") folder.value?.click()
  else go(id)
}
function choose(mode: "tool" | "open") {
  picker.value!.dataset.mode = mode
  picker.value!.accept = mode === "tool" ? formats.value : ".pdf"
  picker.value!.click()
}
function open(fileToOpen: File) {
  file.value = fileToOpen
  go("view")
}
function create(value: Draft) {
  showTools.value = false
  draft.value = value
  resume()
}
function resume() {
  file.value = undefined
  go("view")
}
function select(list: FileList | null, mode: "tool" | "folder" | "open") {
  const accept = mode === "tool" ? formats.value : ".pdf"
  const files = Array.from(list ?? []).filter((f) =>
    accept.split(",").some((ext) => f.name.toLowerCase().endsWith(ext))
  )
  if (!files.length) {
    dialog.value = "Unsupported file"
    return
  }
  if (mode === "tool") {
    queue.value = [...queue.value, ...files]
    return
  }
  recent.value = [...new Set([...files, ...recent.value])]
  if (mode === "folder") go("home")
  else open(files[0])
}
function picked(event: Event) {
  const input = event.target as HTMLInputElement
  select(
    input.files,
    input === folder.value
      ? "folder"
      : input.dataset.mode === "tool"
        ? "tool"
        : "open"
  )
  input.value = ""
}
function shortcuts(event: KeyboardEvent) {
  if (
    event.defaultPrevented ||
    (event.target instanceof Element &&
      event.target.closest("dialog:not(.palette)"))
  )
    return
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "o") {
    event.preventDefault()
    action("open")
    return
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault()
    action("commands")
  }
  if (event.key === "Escape" && !dialog.value && overlay.value)
    discover.value = false
}
watch(tool, () => (queue.value = []))
onMounted(() => {
  // The gallery iframe can first mount before it has a layout width.
  requestAnimationFrame(() => {
    if (overlay.value !== narrow.matches) resize()
  })
  window.addEventListener("hashchange", sync)
  window.addEventListener("keydown", shortcuts)
  narrow.addEventListener("change", resize)
})
onUnmounted(() => {
  window.removeEventListener("hashchange", sync)
  window.removeEventListener("keydown", shortcuts)
  narrow.removeEventListener("change", resize)
})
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
<style scoped>
.pl-shell.workspace {
  --shell-width: 48px;
  --shell-header: 42px;
  height: 100dvh;
  grid-template-rows: 42px minmax(0, 1fr);
  background: var(--chrome);
}
.body {
  position: relative;
  min-width: 0;
  display: flex;
}
.surface {
  flex: 1;
  border: var(--line);
  border-bottom: 0;
  border-right: 0;
  border-radius: 10px 0 0;
  box-shadow: 0 0 28px #17283905;
}
.strip {
  height: 44px;
  padding: 0 8px;
  border-bottom: var(--line);
  gap: 6px;
}
.strip button {
  --btn-fg: var(--muted-foreground);
  --btn-icon: 16px;
}
.resume {
  margin-left: auto;
}
main {
  container-type: inline-size;
  scrollbar-width: thin;
}
@media (max-width: 999px) {
  .body aside {
    position: absolute;
    inset: 0 0 0 auto;
    z-index: 2;
  }
  .scrim {
    position: absolute;
    inset: 0;
    background: #0006;
    z-index: 1;
  }
}
@media (max-width: 759px) {
  .surface {
    border: 0;
    border-radius: 0;
  }
}
@media print {
  .pl-shell.workspace > :is(header, nav),
  .strip,
  .body aside,
  .scrim {
    display: none;
  }
  .pl-shell.workspace,
  .body,
  .surface,
  .surface main {
    display: block;
    height: auto;
    min-height: 0;
    overflow: visible;
    border: 0;
    box-shadow: none;
  }
}
</style>
