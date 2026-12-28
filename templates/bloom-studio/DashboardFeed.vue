<script setup lang="ts">
import Item from "./spanui/components/item.vue"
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
import CardAction from "./spanui/components/card-action.vue"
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
      <h2>{{ recent ? "Recently updated projects" : "Task queue" }}</h2>
      <p>
        {{
          recent
            ? "Latest work from the creative teams"
            : "Overdue work appears first"
        }}
      </p>
      <CardAction
        ><Button
          variant="ghost"
          @click="go(recent ? 'projects' : 'my-tasks?scope=all')"
        >
          View all
          <ArrowRight /> </Button
      ></CardAction>
    </CardHeader>
    <div v-if="recent" data-item-list>
      <Item
        as="button"
        v-for="d in recentProjects"
        :key="d.id"
        class="entry"
        @click="go('projects/' + d.id)"
      >
        <span data-item-media><FolderKanban /></span>
        <span data-item-content>
          <strong>{{ d.title }}</strong>
          <small> {{ d.id }} · {{ d.client || "Studio project" }} </small>
        </span>
        <Badge v-if="d.tasks.length" data-item-optional variant="warning">
          {{ d.tasks.length }}
        </Badge>
        <Badge :status="d.stage">
          {{ d.stage }}
        </Badge>
        <small data-item-meta>{{ d.updated }}</small>
      </Item>
    </div>
    <div v-else data-item-list>
      <Item
        as="button"
        v-for="(task, i) in tasks.slice(0, 6)"
        :key="i"
        class="entry"
        @click="go('projects/' + task.project.id + '?block=tasks')"
      >
        <span data-item-media>
          <TriangleAlert v-if="task.project.overdue" />
          <CircleCheck v-else />
        </span>
        <span data-item-content>
          <strong>{{ task.title }}</strong>
          <small>{{ task.project.title }}</small>
        </span>
        <Badge
          :status="task.project.overdue ? 'Overdue' : task.project.priority"
        >
          {{ task.project.overdue ? "Overdue" : task.project.priority }}
        </Badge>
      </Item>
    </div>
  </StudioCard>
</template>
