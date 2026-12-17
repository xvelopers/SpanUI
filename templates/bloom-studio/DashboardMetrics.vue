<script setup lang="ts">
import { computed } from "vue"
import {
  FolderKanban,
  MessageSquare,
  CalendarClock,
  Users,
  Images,
} from "@lucide/vue"
import Button from "./spanui/components/button.vue"
import MetricCard from "./spanui/layouts/metric-card.vue"
import { slug } from "./workspace"
import { go, projects, tasks, reviews, teams } from "./data"

const metrics = computed(() => [
  {
    label: "Active projects",
    value: projects.filter((p) => p.status === "Active").length,
    detail: "of " + projects.length + " total",
    icon: FolderKanban,
    tone: "",
    target: "Projects",
  },
  {
    label: "Client reviews",
    value: reviews.value.length,
    detail: "awaiting approval",
    icon: MessageSquare,
    tone: "blue",
    target: "Reviews",
  },
  {
    label: "Open tasks",
    value: tasks.value.length,
    detail: tasks.value.filter((t) => t.project.overdue).length + " overdue",
    icon: CalendarClock,
    tone: "orange",
    target: "Tasks",
  },
  {
    label: "Deliverables",
    value: projects.reduce((n, p) => n + p.deliverables.length, 0),
    detail: "across the studio",
    icon: Images,
    tone: "",
    target: "Asset library",
  },
  {
    label: "Studio members",
    value: teams.reduce((n, t) => n + t.members.length, 0),
    detail: "in " + teams.length + " teams",
    icon: Users,
    tone: "blue",
    target: "Directory",
  },
])
</script>

<template>
  <div class="metrics">
    <MetricCard v-for="m in metrics" :key="m.label">
      <Button
        variant="ghost"
        class="metric"
        @click="
          go(m.target === 'Tasks' ? 'my-tasks?scope=all' : slug(m.target))
        "
      >
        <span class="tile" :class="m.tone"><component :is="m.icon" /></span>
        <span class="grow">
          <small>{{ m.label }}</small>
          <span class="numbers">
            <b>{{ m.value }}</b>
            <small class="truncate">{{ m.detail }}</small>
          </span>
        </span>
      </Button>
    </MetricCard>
  </div>
</template>

<style scoped>
.tile.orange {
  background: #fff5e5;
  color: #ec7300;
}
.tile.blue {
  background: #e7f6fe;
  color: #008bd2;
}
.metrics {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border: var(--studio-divider);
  border-radius: 14px;
  overflow: hidden;
  margin-bottom: 24px;
}
#app .metrics .pl-metric-card {
  --space: 0px;
  box-shadow: none;
  background: white;
  border: 0;
  border-radius: 0;
}
#app .metrics .pl-metric-card + .pl-metric-card {
  border-left: var(--studio-divider);
}
#app .metric {
  justify-content: start;
  width: 100%;
  height: 68px;
  gap: 12px;
  padding: 0 16px;
  text-align: left;
  border: 0;
  border-radius: 0;
}
.metric .tile {
  width: 36px;
  height: 36px;
  border-radius: 10px;
}
.numbers {
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.numbers b {
  font-size: 20px;
  line-height: 28px;
  font-weight: 650;
}
@container (max-width: 925px) {
  .metrics {
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  }
  #app .metrics .pl-metric-card {
    box-shadow: 0 0 0 1px var(--border);
  }
}
@container (max-width: 610px) {
  .metrics .pl-metric-card:last-child {
    grid-column: 1/-1;
  }
  .metrics .pl-metric-card:last-child .numbers small {
    display: block;
  }
}
@container (max-width: 480px) {
  .metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  #app .metric {
    padding: 0 8px;
    gap: 8px;
  }
  .metric .tile {
    width: 28px;
    height: 28px;
  }
  .numbers small {
    display: none;
  }
}
</style>
