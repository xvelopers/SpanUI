<script setup lang="ts">
import { Plus } from "@lucide/vue"
import Badge from "./StudioBadge.vue"
import Button from "./spanui/components/button.vue"
import Records from "./Records.vue"
import { projects, panel, stages, dateLabel, go } from "./data"
const columns = [
  { key: "title", label: "Title", width: "26.5%" },
  { key: "status", label: "Status", width: "8.5%" },
  { key: "stage", label: "Stage", width: "9.6%" },
  { key: "client", label: "Client", width: "31.4%" },
  { key: "created", label: "Created", width: "12%" },
  { key: "modified", label: "Modified", width: "12%" },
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
      <div v-if="column === 'title'" class="row">
        <span v-if="item.overdue" class="dot" aria-label="Overdue"></span>
        <a :href="'#/projects/' + item.id">{{ item.title }}</a>
        <Badge v-if="item.tasks.length" class="count" title="Open tasks">
          {{ item.tasks.length }}
        </Badge>
      </div>
      <Badge
        v-else-if="column === 'stage' || column === 'status'"
        variant="secondary"
        :class="[column, item[column]]"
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

<style scoped>
.dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #e00000;
}
</style>
