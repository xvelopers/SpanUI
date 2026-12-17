<script setup lang="ts">
import { computed } from "vue"
import {
  ArrowRight,
  FolderKanban,
  PanelsTopLeft,
  MessageSquare,
  PackageOpen,
  Users,
} from "@lucide/vue"
import SplitLayout from "./spanui/layouts/split-layout.vue"
import Button from "./spanui/components/button.vue"
import { go } from "./data"
const props = defineProps<{ params: URLSearchParams }>()
const topics = [
  {
    id: "brief",
    icon: FolderKanban,
    title: "Start a project",
    action: "Open projects",
    path: "projects",
    steps: [
      [
        "Write the brief",
        "Choose New project and give the work a recognizable title. In Details, describe the audience, objective and deliverables.",
      ],
      [
        "Set priorities",
        "Select the project type, stage and delivery format. Enter the client and estimated hours, then choose a priority.",
      ],
      [
        "Assign a lead",
        "Open Project lead in the links panel. Enter the person responsible and select Save changes.",
      ],
    ],
  },
  {
    id: "layout",
    icon: PanelsTopLeft,
    title: "Arrange your workspace",
    action: "Open projects",
    path: "projects",
    steps: [
      [
        "Move a section",
        "Hover over a section and drag its grip. You can also focus the grip and use the arrow keys to change its position.",
      ],
      [
        "Keep work in view",
        "Use the section menu to keep it open or move it to the side panel. Side panels can open in fullscreen.",
      ],
      [
        "Restore the layout",
        "Choose Reset layout from any section menu. Your browser remembers the arrangement across projects.",
      ],
    ],
  },
  {
    id: "review",
    icon: MessageSquare,
    title: "Review client feedback",
    action: "Open reviews",
    path: "reviews",
    steps: [
      [
        "Request a review",
        "Set the project stage to Review and save your changes. The project will appear in Reviews.",
      ],
      [
        "Record feedback",
        "Open a project from Reviews. Add client comments, create any follow-up tasks and save the project.",
      ],
      [
        "Approve delivery",
        "After the client signs off, select Approve in Reviews. This moves the project to Delivery.",
      ],
    ],
  },
  {
    id: "handoff",
    icon: PackageOpen,
    title: "Prepare a handoff",
    action: "Browse assets",
    path: "asset-library",
    steps: [
      [
        "Check deliverables",
        "Use the plus next to Deliverables to list each item. Set the intended delivery format in Details.",
      ],
      [
        "Attach files",
        "Select Files and choose the files to attach. Save the project to make them available in the asset library.",
      ],
      [
        "Export instructions",
        "Expand Handoff, add delivery notes and download the handoff summary. Project edits and files are available only until this tab reloads.",
      ],
    ],
  },
  {
    id: "people",
    icon: Users,
    title: "Manage teams",
    action: "Open teams",
    path: "teams",
    steps: [
      [
        "Create a team",
        "Choose New team and enter a name. Select Edit team to add a description.",
      ],
      [
        "Add members",
        "Select Add members and enter each person’s name and role. Use the menu beside their name to edit their details.",
      ],
      [
        "Find colleagues",
        "Use Directory to search for a person and open their team.",
      ],
    ],
  },
]
const topic = computed(
  () => topics.find((t) => t.id === props.params.get("topic")) ?? topics[0]
)
</script>
<template>
  <SplitLayout>
    <template #left>
      <nav aria-label="Studio guide">
        <h2>Studio guide</h2>
        <Button
          v-for="t in topics"
          :key="t.id"
          variant="ghost"
          :aria-current="topic === t ? 'page' : undefined"
          @click="go('studio-guide?topic=' + t.id)"
        >
          <component :is="t.icon" />
          {{ t.title }}
        </Button>
      </nav>
    </template>
    <article>
      <div class="intro">
        <h1>{{ topic.title }}</h1>
      </div>
      <div class="step" v-for="([title, text], i) in topic.steps" :key="title">
        <span class="tile">{{ i + 1 }}</span>
        <div>
          <h2>{{ title }}</h2>
          <p>{{ text }}</p>
        </div>
      </div>
      <Button size="lg" @click="go(topic.path)">
        {{ topic.action }}
        <ArrowRight />
      </Button>
    </article>
  </SplitLayout>
</template>
<style scoped>
nav {
  display: grid;
  gap: 4px;
  padding: 0 var(--gutter) 16px;
}
nav h2 {
  margin-bottom: 12px;
}
#app nav button {
  justify-content: start;
  height: 38px;
}
#app nav button[aria-current] {
  background: #e5f1ef;
  color: #003e38;
}
article {
  max-width: 680px;
}
.step {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: var(--studio-divider);
}
.step p {
  line-height: 1.6;
  margin-top: 6px;
}
@container (max-width:800px) {
  nav {
    display: flex;
    overflow-x: auto;
  }
  nav h2 {
    display: none;
  }
}
</style>
