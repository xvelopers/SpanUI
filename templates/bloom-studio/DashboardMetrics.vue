<script setup lang="ts">
import { computed } from "vue"
import {
  FolderKanban,
  MessageSquare,
  CalendarClock,
  Users,
  Images,
} from "@lucide/vue"
import Grid from "./spanui/layouts/grid.vue"
import MetricCard from "./spanui/layouts/metric-card.vue"
import { slug } from "./workspace"
import { go, projects, tasks, reviews, teams } from "./data"

const metrics = computed(() => [
  {
    label: "Active projects",
    value: projects.filter((p) => p.status === "Active").length,
    detail: "of " + projects.length + " total",
    icon: FolderKanban,
    target: "Projects",
  },
  {
    label: "Client reviews",
    value: reviews.value.length,
    detail: "awaiting approval",
    icon: MessageSquare,
    target: "Reviews",
  },
  {
    label: "Open tasks",
    value: tasks.value.length,
    detail: tasks.value.filter((t) => t.project.overdue).length + " overdue",
    icon: CalendarClock,
    target: "Tasks",
  },
  {
    label: "Deliverables",
    value: projects.reduce((n, p) => n + p.deliverables.length, 0),
    detail: "across the studio",
    icon: Images,
    target: "Asset library",
  },
  {
    label: "Studio members",
    value: teams.reduce((n, t) => n + t.members.length, 0),
    detail: "in " + teams.length + " teams",
    icon: Users,
    target: "Directory",
  },
])
</script>
<template>
  <Grid class="metrics" :columns="5" responsive>
    <MetricCard v-for="m in metrics" :key="m.label">
      <button
        type="button"
        data-metric
        @click="
          go(m.target === 'Tasks' ? 'my-tasks?scope=all' : slug(m.target))
        "
      >
        <component :is="m.icon" aria-hidden="true" />
        <span data-metric-label>{{ m.label }}</span>
        <strong>{{ m.value }}</strong>
        <small>{{ m.detail }}</small>
      </button>
    </MetricCard>
  </Grid>
</template>
