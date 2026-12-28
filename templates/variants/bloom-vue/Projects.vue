<script setup lang="ts">
import { Plus, TriangleAlert } from "@lucide/vue"
import Badge from "./StudioBadge.vue"
import Button from "./spanui/components/button.vue"
import Inline from "./spanui/layouts/inline.vue"
import Records from "./Records.vue"
import { projects, panel, stages, dateLabel, go } from "./data"
const columns = [
  { key: "title", label: "Title", width: "26.5%" },
  { key: "status", label: "Status", width: "8.5%" },
  { key: "stage", minWidth: 480, label: "Stage", width: "9.6%" },
  { key: "client", minWidth: 610, label: "Client", width: "31.4%" },
  { key: "created", minWidth: 870, label: "Created", width: "12%" },
  { key: "modified", minWidth: 720, label: "Modified", width: "12%" },
] as const
</script>
<template>
  <div class="intro row">
    <div class="grow">
      <h1>Projects</h1>
      <p>Track creative work from the first brief to final delivery.</p>
    </div>
    <Button size="lg" @click="panel = 'New project'">
      <Plus />
      New project
    </Button>
  </div>
  <Records
    projects
    :rows="projects"
    :columns="[...columns]"
    facet="stage"
    :choices="stages"
    initial="modified"
    @open="go('projects/' + $event.id)"
  >
    <template #default="{ item, column }">
      <Inline v-if="column === 'title'" gap="sm">
        <a :href="'#/projects/' + item.id">{{ item.title }}</a>
        <Badge v-if="item.overdue" variant="destructive" title="Overdue">
          <TriangleAlert aria-label="Overdue" />
          {{ item.tasks.length || "" }}
        </Badge>
        <Badge v-else-if="item.tasks.length" variant="warning" title="Open tasks">
          {{ item.tasks.length }}
        </Badge>
      </Inline>
      <Badge
        v-else-if="column === 'stage' || column === 'status'"
        :status="item[column]"
      >
        {{ item[column] }}
      </Badge>
      <p v-else-if="column === 'created' || column === 'modified'">
        {{ dateLabel(item[column]) }}
      </p>
      <template v-else>{{ item.client || "—" }}</template>
    </template>
  </Records>
</template>
