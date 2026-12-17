<script setup lang="ts">
import {
  History,
  Files,
  MessageSquare,
  Paperclip,
  Layers,
  Ellipsis,
  PencilRuler,
  Wrench,
  Settings,
  PanelLeft,
  House,
} from "@lucide/vue"
import Button from "./spanui/components/button.vue"
defineProps<{ active: string }>()
defineEmits<{ action: [id: string] }>()
const items = [
  { id: "home", name: "Home", icon: House },
  { id: "recent", name: "Recent", icon: History },
  { id: "organize", name: "Organize pages", icon: Files },
  { id: "text", name: "Text to PDF", icon: MessageSquare },
  { id: "merge", name: "Merge files", icon: Paperclip },
  { id: "compare", name: "Compare", icon: Layers },
  { id: "new", name: "New document", icon: Ellipsis },
  { id: "editor", name: "Editor tools", icon: PencilRuler },
  { id: "commands", name: "Tools", icon: Wrench },
  { id: "settings", name: "Settings", icon: Settings },
  { id: "discover", name: "Discover", icon: PanelLeft },
]
</script>
<template>
  <nav
    aria-label="Workspace"
    data-shell-nav
    data-collapsible="none"
    class="rail"
  >
    <Button
      v-for="item in items"
      :key="item.id"
      data-close-nav
      variant="ghost"
      :aria-label="item.name"
      :title="item.name"
      :class="{ active: active === item.id }"
      @click="$emit('action', item.id)"
    >
      <component :is="item.icon" /><span>{{ item.name }}</span>
    </Button>
  </nav>
</template>
<style scoped>
.pl-shell > .rail {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  padding: 50px 0 8px;
  background: var(--chrome);
}
.rail button {
  --btn-fg: #717477;
  --btn-muted: #fff;
}
.rail button:nth-last-child(2) {
  margin-top: auto;
}
.rail .active {
  --btn-fg: #f04f45;
  background: #fa51481a;
}
.rail button:last-child {
  --btn-fg: var(--primary);
}
.rail button:first-child,
.rail span {
  display: none;
}
@media (max-width: 759px) {
  .pl-shell > .rail {
    padding: 12px;
    align-items: stretch;
  }
  .rail button,
  .rail button:first-child {
    display: flex;
    justify-content: start;
    gap: 12px;
  }
  .rail span {
    display: inline;
    color: var(--foreground);
  }
}
</style>
