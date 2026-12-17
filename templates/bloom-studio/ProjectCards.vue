<script setup lang="ts">
import { ref } from "vue"
import { Check, Download, Plus, X } from "@lucide/vue"
import Block from "./spanui/layouts/block.vue"
import Button from "./spanui/components/button.vue"
import Field from "./spanui/components/field.vue"
import FieldLabel from "./spanui/components/field-label.vue"
import Input from "./spanui/components/input.vue"
import Textarea from "./spanui/components/textarea.vue"
import { download } from "./workspace"
import { dateLabel, type Project } from "./data"

const { project } = defineProps<{ project: Project }>()
const modal = defineModel<string>("modal", { required: true })
const comment = ref("")

function postFeedback() {
  if (!comment.value.trim()) return
  project.feedback.push(comment.value.trim())
  comment.value = ""
}
function attach(event: Event) {
  const input = event.target as HTMLInputElement
  project.files.push(...Array.from(input.files ?? []))
  input.value = ""
}
function exportHandoff() {
  const lines = [
    project.title,
    project.id,
    project.client,
    project.lead,
    project.format,
    "",
    "Deliverables",
    ...project.deliverables,
    "",
    "Notes",
    project.handoff,
  ]
  download(
    new File([lines.join("\n")], project.id + "-handoff.txt", {
      type: "text/plain",
    })
  )
}
</script>

<template>
  <Block
    id="lead"
    title="Project lead"
    placement="links"
    icon-path="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75"
  >
    <Field>
      <FieldLabel for="lead-name">Project lead</FieldLabel>
      <Input id="lead-name" v-model="project.lead" />
    </Field>
  </Block>
  <Block
    id="feedback"
    title="Client feedback"
    placement="links"
    :rank="1"
    :count="project.feedback.length"
    icon-path="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
  >
    <div class="items">
      <p v-if="!project.feedback.length">No client comments yet.</p>
      <div v-for="(text, i) in project.feedback" :key="i" class="row">
        <span class="grow">{{ text }}</span>
        <Button
          size="icon-sm"
          variant="ghost"
          :aria-label="'Remove comment ' + (i + 1)"
          @click="project.feedback.splice(i, 1)"
        >
          <X />
        </Button>
      </div>
      <form class="items" @submit.prevent="postFeedback">
        <Textarea
          v-model="comment"
          aria-label="Client comment"
          placeholder="Add client feedback"
        />
        <Button type="submit" class="end" :disabled="!comment.trim()">
          Add feedback
        </Button>
      </form>
    </div>
  </Block>
  <Block
    id="activity"
    title="Activity"
    placement="links"
    :rank="2"
    icon-path="M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z M12 6 12 12 16 14"
  >
    <div class="items">
      <div>
        Last saved
        <small>{{ dateLabel(project.modified) }}</small>
      </div>
      <div>
        Project created
        <small>{{ dateLabel(project.created) }}</small>
      </div>
    </div>
  </Block>
  <Block
    id="files"
    title="Files"
    placement="links"
    :rank="3"
    :count="project.files.length"
    icon-path="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
  >
    <div class="items">
      <Field>
        <FieldLabel for="project-files">Attach files</FieldLabel>
        <Input id="project-files" type="file" multiple @change="attach" />
        <small>Attachments stay in this tab until you reload.</small>
      </Field>
      <div v-for="(file, i) in project.files" :key="i" class="row">
        <span class="grow">{{ file.name }}</span>
        <Button
          size="icon-sm"
          variant="ghost"
          :aria-label="'Download ' + file.name"
          @click="download(file)"
        >
          <Download />
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          :aria-label="'Remove ' + file.name"
          @click="project.files.splice(i, 1)"
        >
          <X />
        </Button>
      </div>
    </div>
  </Block>
  <Block
    id="tasks"
    title="Tasks"
    placement="side"
    default-collapsed
    :count="project.tasks.length"
    icon-path="M0 0m3 17 2 2 4-4 M0 0m3 7 2 2 4-4 M13 6h8 M13 12h8 M13 18h8"
  >
    <template #actions>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Add task"
        @click="modal = 'Add task'"
      >
        <Plus />
      </Button>
    </template>
    <div class="items">
      <p v-if="!project.tasks.length">No open tasks.</p>
      <div v-for="(task, i) in project.tasks" :key="i" class="row">
        <span class="grow">{{ task }}</span>
        <Button
          variant="outline"
          size="sm"
          :aria-label="'Complete ' + task"
          @click="project.tasks.splice(i, 1)"
        >
          <Check />
          Done
        </Button>
      </div>
    </div>
  </Block>
  <Block
    id="handoff"
    title="Handoff"
    placement="side"
    :rank="1"
    default-collapsed
    icon-path="M12 9v5M5 18v-4h14v4M9 3h6v6H9zM2 18h6v4H2zM16 18h6v4h-6z"
  >
    <div class="items">
      <strong>{{ project.format }}</strong>
      <div v-for="(name, i) in project.deliverables" :key="i">{{ name }}</div>
      <Field>
        <FieldLabel for="handoff">Handoff notes</FieldLabel>
        <Textarea
          id="handoff"
          v-model="project.handoff"
          placeholder="Delivery instructions"
        />
      </Field>
      <Button class="end" variant="outline" @click="exportHandoff">
        <Download />
        Download handoff
      </Button>
    </div>
  </Block>
</template>

<style scoped>
.items {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
</style>
