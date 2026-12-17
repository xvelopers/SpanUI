<script setup lang="ts">
import { computed, ref } from "vue"
import { Search, ChevronDown, X } from "@lucide/vue"
import Button from "./spanui/components/button.vue"
import Input from "./spanui/components/input.vue"
import Kbd from "./spanui/components/kbd.vue"
import { groups } from "./editor"
defineProps<{ active: string }>()
defineEmits<{ select: [name: string]; close: [] }>()
const query = ref("")
const folded = ref(new Set(["Measure", "Cleanup"]))
const matches = computed(() =>
  groups
    .map((g) => ({
      ...g,
      items: g.items.filter((t) =>
        t.name.toLowerCase().includes(query.value.toLowerCase().trim())
      ),
    }))
    .filter((g) => g.items.length)
)
function toggle(name: string) {
  if (folded.value.has(name)) folded.value.delete(name)
  else folded.value.add(name)
}
</script>
<template>
  <section class="toolbox" aria-label="Editor tools">
    <div class="row heading">
      Editor tools
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="Close editor tools"
        @click="$emit('close')"
        ><X
      /></Button>
    </div>
    <label
      ><Search /><Input
        v-model="query"
        type="search"
        aria-label="Search editor tools"
        placeholder="Search editor tools"
        @keydown.enter.prevent="
          matches.length && $emit('select', matches[0].items[0].name)
        "
    /></label>
    <div class="list">
      <p v-if="!matches.length">No matching tools</p>
      <div v-for="group in matches" :key="group.name">
        <button
          class="row group"
          :aria-expanded="!!query || !folded.has(group.name)"
          @click="toggle(group.name)"
        >
          <ChevronDown />{{ group.name }}<span>{{ group.items.length }}</span>
        </button>
        <template v-if="query || !folded.has(group.name)">
          <Button
            v-for="item in group.items"
            :key="item.name"
            variant="ghost"
            size="sm"
            :aria-label="item.name"
            :aria-pressed="active === item.name"
            @click="$emit('select', item.name)"
          >
            <component :is="item.icon" />{{ item.name
            }}<Kbd v-if="item.key">{{ item.key }}</Kbd>
          </Button>
        </template>
      </div>
    </div>
  </section>
</template>
<style scoped>
.toolbox {
  width: 240px;
  flex: none;
  background: var(--chrome);
  display: flex;
  flex-direction: column;
  border-right: var(--line);
  font-size: 12px;
}
.heading {
  padding: 0 12px;
  height: 36px;
  border-bottom: var(--line);
  text-transform: uppercase;
  color: var(--soft);
  flex: none;
}
.heading button,
.group span,
.list kbd {
  margin-left: auto;
}
label {
  position: relative;
  margin: 8px 12px 0;
}
label svg {
  position: absolute;
  top: 9px;
  left: 10px;
  width: 14px;
  height: 14px;
  color: var(--soft);
}
label input {
  height: 32px;
  padding-left: 32px;
  font-size: 12px;
  background: var(--background);
}
.list {
  padding: 6px 8px;
  overflow: auto;
  scrollbar-width: thin;
}
.group {
  width: 100%;
  border: 0;
  background: none;
  color: var(--soft);
  gap: 4px;
  text-transform: uppercase;
  font: inherit;
  font-size: 10px;
  height: 30px;
  padding: 0 4px;
}
.group svg {
  width: 12px;
}
.group[aria-expanded="false"] svg {
  transform: rotate(-90deg);
}
.list button.ui-button {
  width: 100%;
  justify-content: start;
  padding: 0 7px;
  font-size: 12px;
  gap: 8px;
  margin-bottom: 2px;
}
.list .ui-button svg {
  color: var(--soft);
  --btn-icon: 16px;
}
.list [aria-pressed="true"] {
  background: var(--muted);
}
.list .ui-button[aria-pressed="true"] svg {
  color: #fa5148;
}
.list kbd {
  border: var(--line);
  background: var(--background);
  font-size: 9px;
  width: 16px;
  height: 16px;
  min-width: 16px;
}
</style>
