<script setup lang="ts">
import { computed, ref, onMounted } from "vue"
import {
  ChevronRight,
  Pencil,
  RefreshCw,
  Copy,
  Check,
  Signpost,
  Tag,
  Briefcase,
  UserRound,
  CalendarPlus,
  Ellipsis,
  PackageOpen,
  Plus,
  PanelLeft,
} from "@lucide/vue"
import Button from "./spanui/components/button.vue"
import Badge from "./StudioBadge.vue"
import Input from "./spanui/components/input.vue"
import Textarea from "./spanui/components/textarea.vue"
import Field from "./spanui/components/field.vue"
import FieldLabel from "./spanui/components/field-label.vue"
import Select from "./spanui/components/select.vue"
import ProjectCards from "./ProjectCards.vue"
import StudioDialog from "./StudioDialog.vue"
import BlockPage from "./spanui/layouts/block-page.vue"
import Block from "./spanui/layouts/block.vue"
import DropdownMenu from "./spanui/components/dropdown-menu.vue"
import DropdownMenuTrigger from "./spanui/components/dropdown-menu-trigger.vue"
import DropdownMenuItem from "./spanui/components/dropdown-menu-item.vue"
import {
  options,
  stages,
  types,
  timestamp,
  type Project,
  projectListOpen,
  projects,
  go,
} from "./data"
const props = defineProps<{ project: Project; block?: string }>()
const emit = defineEmits<{ save: [project: Project] }>()
const board = ref<InstanceType<typeof BlockPage>>()
const filter = ref("")
const matches = computed(() =>
  projects.filter((p) =>
    [p.title, p.client, p.id]
      .join(" ")
      .toLowerCase()
      .includes(filter.value.trim().toLowerCase())
  )
)
function switchProject(id: string) {
  if (board.value?.$el.querySelector(".pl-panels[data-stacked]"))
    projectListOpen.value = false
  go("projects/" + id)
}
onMounted(() => {
  if (props.block)
    board.value?.$el.dispatchEvent(
      new CustomEvent("reveal-block", { detail: props.block })
    )
})
function copyProject(source: Project): Project {
  return {
    ...source,
    deliverables: [...source.deliverables],
    tasks: [...source.tasks],
    feedback: [...source.feedback],
    files: [...source.files],
  }
}
const draft = ref(copyProject(props.project))
const changed = computed(
  () =>
    JSON.stringify(draft.value) !== JSON.stringify(props.project) ||
    draft.value.files.some((file, i) => file !== props.project.files[i])
)
const edit = ref(false),
  copied = ref(false),
  modal = ref(""),
  value = ref("")
const fields = [
  { key: "type", label: "Project type", choices: types },
  { key: "stage", label: "Stage", choices: stages },
  { key: "client", label: "Client", choices: [] },
  { key: "hours", label: "Estimated hours", choices: [] },
  {
    key: "format",
    label: "Delivery format",
    choices: ["Print", "Digital", "Print and digital"],
  },
  { key: "priority", label: "Priority", choices: ["Low", "Normal", "High"] },
] as const
function add() {
  if (!value.value.trim()) return
  const group = modal.value === "Add deliverable" ? "deliverables" : "tasks"
  draft.value[group].push(value.value.trim())
  board.value?.$el.dispatchEvent(
    new CustomEvent("reveal-block", { detail: group })
  )
  value.value = modal.value = ""
}
function discard() {
  draft.value = copyProject(props.project)
  edit.value = false
}
function save() {
  draft.value.title = draft.value.title.trim()
  emit("save", {
    ...copyProject(draft.value),
    modified: timestamp(),
    updated: "Just now",
  })
  edit.value = false
  draft.value = copyProject(props.project)
}
async function copy() {
  try {
    await navigator.clipboard.writeText(draft.value.id)
    copied.value = true
    setTimeout(() => (copied.value = false), 1600)
  } catch {
    modal.value = "Copy project ID"
  }
}
</script>
<template>
  <Teleport defer to="#trail">
    <a href="#/projects">Projects</a>
    <ChevronRight />
    <Input
      v-if="edit"
      v-model="draft.title"
      aria-label="Project title"
      maxlength="70"
      @keydown.enter="edit = false"
    />
    <b v-else class="truncate">{{ draft.title }}</b>
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label="Edit title"
      @click="edit = !edit"
    >
      <Pencil />
    </Button>
    <Button
      class="end"
      variant="ghost"
      size="icon-sm"
      aria-label="Discard changes"
      @click="discard"
    >
      <RefreshCw />
    </Button>
    <Button :disabled="!changed || !draft.title.trim()" @click="save">
      Save changes
    </Button>
  </Teleport>
  <div class="summary row">
    <Button
      class="switcher"
      variant="outline"
      size="sm"
      aria-label="Toggle project list"
      :aria-expanded="projectListOpen"
      @click="projectListOpen = !projectListOpen"
    >
      <PanelLeft />
      Projects
    </Button>
    <Button
      class="project-id"
      variant="outline"
      aria-label="Copy project ID"
      @click="copy"
    >
      {{ project.id }}
      <Check v-if="copied" />
      <Copy v-else />
    </Button>
    <Badge :class="draft.status">
      <span class="dot" />
      {{ draft.status }}
    </Badge>
    <span>
      <Signpost />
      {{ draft.stage }}
    </span>
    <span>
      <Tag />
      {{ draft.type }}
    </span>
    <span>
      <Briefcase />
      {{ draft.client || "n/a" }}
    </span>
    <span>
      <UserRound />
      {{ draft.lead }}
    </span>
    <span class="end">
      <CalendarPlus />
      <p>Project created</p>
      <u :title="draft.created">{{ project.age }}</u>
    </span>
  </div>
  <BlockPage
    ref="board"
    class="project-board"
    :nav="false"
    storage-key="bloom.studio.projects"
    :left-width="240"
    wide
  >
    <template #left>
      <nav
        v-if="projectListOpen"
        class="project-list"
        aria-label="Switch project"
      >
        <h2>Projects</h2>
        <Input
          type="search"
          v-model="filter"
          aria-label="Filter projects"
          placeholder="Filter projects"
        />
        <small v-if="changed">
          Save or discard changes before switching projects.
        </small>
        <Button
          v-for="p in matches"
          :key="p.id"
          variant="ghost"
          :aria-current="p.id === project.id ? 'page' : undefined"
          :disabled="changed && p.id !== project.id"
          @click="switchProject(p.id)"
        >
          <span class="grow">
            <span class="truncate">{{ p.title }}</span>
            <small class="truncate">{{ p.client || p.id }}</small>
          </span>
        </Button>
        <p v-if="!matches.length">No projects found.</p>
      </nav>
    </template>
    <Block
      id="details"
      title="Details"
      icon-path="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z M14 2v4a2 2 0 0 0 2 2h4 M10 9H8 M16 13H8 M16 17H8"
      flush
    >
      <template #menu>
        <Button
          variant="ghost"
          @click="draft.status = draft.status === 'Draft' ? 'Active' : 'Draft'"
        >
          Mark as {{ draft.status === "Draft" ? "active" : "draft" }}
        </Button>
        <Button variant="ghost" :disabled="!changed" @click="discard">
          Discard changes
        </Button>
      </template>
      <div class="fields">
        <Field>
          <FieldLabel for="description">Description</FieldLabel>
          <Textarea id="description" v-model="draft.description" />
        </Field>
        <Field v-for="f in fields" :key="f.key">
          <FieldLabel :for="f.key">{{ f.label }}</FieldLabel>
          <Select
            v-if="f.choices.length"
            :id="f.key"
            v-model="draft[f.key]"
            :items="options([...f.choices])"
          />
          <Input
            v-else
            :id="f.key"
            v-model="draft[f.key]"
            :inputmode="f.key === 'hours' ? 'decimal' : 'text'"
          />
        </Field>
      </div>
    </Block>
    <Block
      id="deliverables"
      title="Deliverables"
      :rank="1"
      :count="draft.deliverables.length"
      icon-path="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12 M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"
      flush
    >
      <template #actions>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Add deliverable"
          @click="modal = 'Add deliverable'"
        >
          <Plus />
        </Button>
      </template>
      <template #menu>
        <Button variant="ghost" @click="draft.deliverables.sort()">
          Sort by name
        </Button>
      </template>
      <div class="deliverables">
        <p v-if="!draft.deliverables.length">No deliverables yet.</p>
        <div
          v-for="(deliverable, i) in draft.deliverables"
          :key="i"
          class="row deliverable"
        >
          <span class="tile"><PackageOpen /></span>
          <div class="grow">
            <div class="row">
              {{ deliverable }}
              <Badge variant="secondary">{{ draft.format }}</Badge>
            </div>
            <small>
              {{ draft.title }} · {{ draft.client || "Studio project" }}
            </small>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              size="icon-sm"
              variant="ghost"
              :aria-label="'Manage ' + deliverable"
            >
              <Ellipsis />
            </DropdownMenuTrigger>
            <DropdownMenuItem @click="draft.deliverables.splice(i, 1)">
              Remove deliverable
            </DropdownMenuItem>
          </DropdownMenu>
        </div>
      </div>
    </Block>
    <ProjectCards v-model:modal="modal" :project="draft" />
  </BlockPage>
  <StudioDialog v-if="modal" :title="modal" @close="modal = value = ''">
    <form v-if="modal.startsWith('Add')" @submit.prevent="add">
      <Input
        v-model="value"
        aria-label="Name"
        placeholder="Name"
        required
        autofocus
      />
      <Button type="submit" :disabled="!value.trim()">Add</Button>
    </form>
    <p v-else>{{ draft.id }}</p>
  </StudioDialog>
</template>

<style scoped>
#trail a,
#trail svg {
  color: var(--soft);
}
#trail .ui-input {
  max-width: 320px;
}
#trail .ui-button[data-size="icon-xs"] {
  margin-left: -6px;
  opacity: 0.65;
}
#trail .ui-button:disabled {
  opacity: 0.46;
}
.summary {
  min-height: 47px;
  flex: none;
  border-bottom: var(--studio-divider);
  padding: 8px 24px;
  font-size: 12px;
  gap: 12px;
  flex-wrap: wrap;
}
.summary > span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.summary :where(svg) {
  width: 14px;
  height: 14px;
  color: var(--soft);
}
.summary .dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
#app .summary .project-id {
  font: 12px monospace;
  background: #fafafa;
  height: 26px;
  padding: 0 7px;
  gap: 6px;
  --btn-icon: 12px;
}
#app .switcher[aria-expanded="true"],
#app .project-list [aria-current="page"] {
  background: #e5f1ef;
  color: #003e38;
}
.project-list {
  display: grid;
  gap: 4px;
  padding: 0 12px 16px;
  grid-template-columns: minmax(0, 1fr);
}
.project-list h2,
.project-list .ui-input {
  margin: 0 0 10px;
}
#app .project-list button {
  height: 48px;
  text-align: start;
  line-height: 18px;
}
.project-list .truncate {
  display: block;
}
.project-board :deep([data-stacked]) .project-list {
  max-height: 250px;
  overflow: auto;
}
.fields,
.deliverables {
  padding: 0 var(--unit-pad) var(--unit-pad);
}
.project-board
  :deep(.pl-unit:not([data-placement="main"]) > [data-body][data-flush]) {
  padding-top: var(--unit-pad);
}
.fields {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.fields .ui-field:first-child {
  flex-basis: 100%;
}
.fields .ui-field {
  flex: 1 1 max(208px, 50% - 8px);
  gap: 12px;
}
#app .fields .ui-field-label {
  font-weight: 400;
  line-height: 20px;
}
.fields .ui-textarea {
  height: 96px;
  resize: vertical;
}
.fields :deep(.ui-select),
.fields .ui-input {
  width: 100%;
  height: 36px;
}
.deliverable {
  padding: 12px 0;
  gap: 12px;
}
.deliverable .row {
  flex-wrap: wrap;
}
.deliverable small {
  margin-top: 4px;
}
.deliverable .tile {
  background: #f5f5f5;
  color: var(--soft);
}
@container (max-width: 799px) {
  .summary {
    padding: 12px 16px;
  }
  .summary .end {
    margin: 0;
  }
}
@media (max-width: 530px) {
  #trail a {
    font-size: 12px;
  }
  #trail .ui-button[data-size="icon-sm"] {
    display: none;
  }
  #trail .ui-button[data-variant="default"] {
    margin-left: auto;
    padding-inline: 6px;
    font-size: 12px;
  }
  #trail .ui-input {
    width: 0;
    flex: 1;
  }
}
</style>
