<script setup lang="ts">
import { computed } from "vue"
import {
  FolderKanban,
  ArrowRight,
  TriangleAlert,
  CircleCheck,
} from "@lucide/vue"
import Button from "./spanui/components/button.vue"
import Badge from "./StudioBadge.vue"
import StudioCard from "./StudioCard.vue"
import CardHeader from "./spanui/components/card-header.vue"
import { go, projects, tasks } from "./data"

defineProps<{ recent?: boolean }>()
const recentProjects = computed(() =>
  [...projects].sort((a, b) => b.modified.localeCompare(a.modified)).slice(0, 6)
)
</script>

<template>
  <StudioCard class="feed">
    <CardHeader>
      <div class="grow">
        <h2>{{ recent ? "Recently updated projects" : "Task queue" }}</h2>
        <p>
          {{
            recent
              ? "Latest work from the creative teams"
              : "Overdue work appears first"
          }}
        </p>
      </div>
      <Button
        variant="ghost"
        @click="go(recent ? 'projects' : 'my-tasks?scope=all')"
      >
        View all
        <ArrowRight />
      </Button>
    </CardHeader>
    <div v-if="recent">
      <Button
        v-for="d in recentProjects"
        :key="d.id"
        variant="ghost"
        class="entry"
        @click="go('projects/' + d.id)"
      >
        <span class="tile"><FolderKanban /></span>
        <span class="grow">
          <span class="truncate">{{ d.title }}</span>
          <small class="truncate">
            {{ d.id }} · {{ d.client || "Studio project" }}
          </small>
        </span>
        <Badge v-if="d.tasks.length" class="Draft">
          {{ d.tasks.length }}
        </Badge>
        <Badge class="stage" :class="d.stage" variant="secondary">
          {{ d.stage }}
        </Badge>
        <small class="age">{{ d.updated }}</small>
      </Button>
    </div>
    <div v-else>
      <Button
        v-for="(task, i) in tasks.slice(0, 6)"
        :key="i"
        variant="ghost"
        class="entry"
        @click="go('projects/' + task.project.id + '?block=tasks')"
      >
        <span class="tile" :class="{ red: task.project.overdue }">
          <TriangleAlert v-if="task.project.overdue" />
          <CircleCheck v-else />
        </span>
        <span class="grow">
          <span class="truncate">{{ task.title }}</span>
          <small class="truncate">{{ task.project.title }}</small>
        </span>
        <small :class="{ late: task.project.overdue }">
          {{ task.project.overdue ? "Overdue" : task.project.priority }}
        </small>
      </Button>
    </div>
  </StudioCard>
</template>

<style scoped>
.tile.red {
  background: #ffe7e8;
  color: #ed0000;
}
#app .feed {
  padding: 24px 8px 8px;
}
#app .feed .ui-card-header {
  display: flex;
  gap: 8px;
  padding: 0 16px 18px;
  align-items: start;
}
#app .feed h2 {
  line-height: 16px;
  letter-spacing: normal;
}
#app .feed p {
  font-size: 14px;
  line-height: 20px;
  margin-top: 6px;
}
#app .entry {
  width: 100%;
  justify-content: start;
  text-align: left;
  height: 56px;
  gap: 12px;
  padding: 0 16px;
  line-height: 18px;
  border: 0;
  position: relative;
}
.entry + .entry:before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: -1px;
  border-top: var(--studio-divider);
}
.entry + .entry {
  margin-top: 1px;
}
.age {
  width: 96px;
  text-align: end;
}
#app .late {
  color: #e00000;
}
@container (max-width: 610px) {
  #app .feed {
    padding-top: 16px;
  }
  #app .feed .ui-card-header {
    padding: 0 4px 12px;
  }
  #app .entry {
    padding: 0 4px;
    gap: 6px;
  }
  .entry .age,
  .entry .ui-badge.Draft {
    display: none;
  }
}
</style>
