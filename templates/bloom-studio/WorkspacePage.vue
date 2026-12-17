<script setup lang="ts">
import { computed, ref } from "vue"
import { Check, Plus, UserRound, Users } from "@lucide/vue"
import Badge from "./StudioBadge.vue"
import WorkspaceResults from "./WorkspaceResults.vue"
import StudioDialog from "./StudioDialog.vue"
import Button from "./spanui/components/button.vue"
import Label from "./spanui/components/label.vue"
import Input from "./spanui/components/input.vue"
import Select from "./spanui/components/select.vue"
import { go, projects } from "./data"
import { entries, touch, type Entry } from "./workspace"

const props = defineProps<{ section: string; params: URLSearchParams }>()
const views = {
  "My tasks": { kind: "Task", text: "Open tasks on projects you lead." },
  Clients: { kind: "Client", text: "Select a client to see their projects." },
  Reviews: {
    kind: "Review",
    text: "Read client feedback and approve projects for delivery.",
  },
  "Asset library": {
    kind: "Asset",
    text: "Find deliverables and files attached to studio projects.",
  },
  Directory: { kind: "Person", text: "Find a colleague and open their team." },
} as const
const view = computed(() => views[props.section as keyof typeof views])
const all = computed(() => props.params.get("scope") === "all")
const rows = computed(() =>
  entries.value.filter(
    (row) =>
      row.kind === view.value.kind &&
      (row.kind !== "Task" || all.value || row.owner === "Maya Chen")
  )
)
const choices = computed(() =>
  projects
    .filter((p) => all.value || p.lead === "Maya Chen")
    .map((p) => ({ label: p.title, value: p.id }))
)
const modal = ref("")
const current = ref<Entry>()
const name = ref("")
const projectId = ref("")
function create() {
  projectId.value = choices.value[0]?.value ?? ""
  name.value = ""
  modal.value = "New task"
}
function approve(item: Entry) {
  current.value = item
  modal.value = "Approve review"
}
function submit() {
  if (modal.value === "New task") {
    const p = projects.find((p) => p.id === projectId.value)
    if (!p || !name.value.trim()) return
    p.tasks.push(name.value.trim())
    touch(p)
  } else if (current.value?.project) {
    current.value.project.stage = "Delivery"
    touch(current.value.project)
  }
  modal.value = ""
}
function finish(item: Entry) {
  if (item.project && item.task !== undefined) {
    item.project.tasks.splice(item.task, 1)
    touch(item.project)
  }
}
</script>
<template>
  <div class="intro row">
    <div class="grow">
      <div class="row">
        <h1>{{ view.kind === "Task" && all ? "All tasks" : section }}</h1>
        <Badge variant="secondary">{{ rows.length }}</Badge>
      </div>
      <p>
        {{
          view.kind === "Task" && all
            ? "Open tasks across the studio."
            : view.text
        }}
      </p>
    </div>
    <template v-if="view.kind === 'Task'">
      <Button
        variant="outline"
        size="lg"
        @click="go(all ? 'my-tasks' : 'my-tasks?scope=all')"
      >
        <UserRound v-if="all" />
        <Users v-else />
        {{ all ? "My tasks" : "All tasks" }}
      </Button>
      <Button size="lg" :disabled="!choices.length" @click="create">
        <Plus />
        New task
      </Button>
    </template>
    <Button v-if="view.kind === 'Person'" size="lg" @click="go('teams')">
      <Users />
      Manage teams
    </Button>
  </div>
  <WorkspaceResults
    :label="view.kind === 'Task' ? 'Tasks' : section"
    :rows="rows"
    :kind="view.kind"
  >
    <template #actions="{ item }">
      <Button
        v-if="item.kind === 'Task'"
        variant="outline"
        size="sm"
        :aria-label="'Complete ' + item.name"
        @click="finish(item)"
      >
        <Check />
        Done
      </Button>
      <Button
        v-if="item.kind === 'Review'"
        variant="outline"
        size="sm"
        :aria-label="'Approve ' + item.name"
        @click="approve(item)"
      >
        Approve
      </Button>
    </template>
    <template #empty>
      {{
        rows.length
          ? "No matches. Try another filter."
          : "There are no items here yet."
      }}
    </template>
  </WorkspaceResults>
  <StudioDialog v-if="modal" :title="modal" @close="modal = ''">
    <form @submit.prevent="submit">
      <template v-if="modal === 'New task'">
        <Label for="task">Task name</Label>
        <Input id="task" v-model="name" required autofocus maxlength="100" />
        <Label for="task-project">Project</Label>
        <Select id="task-project" v-model="projectId" :items="choices" />
        <Button type="submit" :disabled="!name.trim()">Add task</Button>
      </template>
      <template v-else>
        <p>
          Move
          <b>{{ current?.name }}</b>
          to Delivery and remove it from the review queue?
        </p>
        <div class="row">
          <Button class="end" variant="outline" @click="modal = ''">
            Cancel
          </Button>
          <Button type="submit">Approve</Button>
        </div>
      </template>
    </form>
  </StudioDialog>
</template>
