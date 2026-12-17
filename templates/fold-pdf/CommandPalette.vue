<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from "vue"
import {
  Search,
  ArrowDown,
  ArrowUp,
  CornerDownLeft,
  Compass,
  Settings,
  History,
  CircleHelp,
  House,
  FolderOpen,
  FilePlus,
  Folder,
  PencilRuler,
} from "@lucide/vue"
import Command from "./spanui/components/command.vue"
import Kbd from "./spanui/components/kbd.vue"
import { tools } from "./data"

defineEmits<{ action: [id: string]; close: [] }>()
const dialog = ref<HTMLDialogElement>()
const modifier = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"
type Action = {
  id: string
  name: string
  icon: typeof Search
  keys?: string
  hint?: string
}
const globalActions: Action[] = [
  { id: "open", name: "Open PDF", icon: FolderOpen, keys: modifier + " O" },
  {
    id: "new",
    name: "New from template",
    icon: FilePlus,
    hint: "create blank document",
  },
  { id: "folder", name: "Open folder of PDFs", icon: Folder },
  { id: "recent", name: "Recent files", icon: History },
  { id: "settings", name: "Settings", icon: Settings },
  {
    id: "help",
    name: "About FoldPDF",
    icon: CircleHelp,
    hint: "help shortcuts",
  },
]
const panels = [
  { id: "editor", name: "Editor tools", icon: PencilRuler },
  { id: "home", name: "Start screen", icon: House },
  { id: "discover", name: "Toggle Discover", icon: Compass },
]
const groups: { name: string; items: Action[] }[] = [
  { name: "Global", items: globalActions },
  { name: "Document tools", items: tools.slice(0, 5) },
  { name: "Sidebar & panels", items: panels },
  { name: "More PDF tools", items: tools.slice(5) },
]
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <dialog
    ref="dialog"
    class="palette"
    aria-label="Command palette"
    @cancel.prevent="$emit('close')"
    @click.self="$emit('close')"
  >
    <Command class="commands">
      <div class="search row">
        <Search aria-hidden="true" />
        <input
          autofocus
          autocomplete="off"
          :spellcheck="false"
          role="combobox"
          aria-label="Find a command"
          placeholder="Search tools, panels, and actions…"
        />
        <button
          type="button"
          aria-label="Close command palette"
          @click="$emit('close')"
        >
          <Kbd>Esc</Kbd>
        </button>
      </div>
      <div role="listbox" aria-label="Actions">
        <div
          v-for="group in groups"
          :key="group.name"
          role="group"
          :aria-label="group.name"
        >
          <div
            v-for="item in group.items"
            :key="item.id"
            role="option"
            :data-value="item.name"
            :data-keywords="item.hint"
            @click="$emit('action', item.id)"
          >
            <component :is="item.icon" />{{ item.name }}
            <Kbd v-if="item.keys">{{ item.keys }}</Kbd>
          </div>
        </div>
        <div hidden data-empty role="status">No matching actions.</div>
      </div>
    </Command>
    <footer>
      <Kbd aria-label="Up"><ArrowUp /></Kbd
      ><Kbd aria-label="Down"><ArrowDown /></Kbd>
      <span>Navigate</span>
      <Kbd aria-label="Enter"><CornerDownLeft /></Kbd><span>Select</span>
    </footer>
  </dialog>
</template>

<style scoped>
.palette {
  position: fixed;
  inset: 10dvh 0 auto;
  margin: 0 auto;
  padding: 0;
  width: min(512px, 100% - 24px);
  max-width: none;
  background: white;
  color: var(--foreground);
  border: var(--line);
  border-radius: 12px;
  box-shadow:
    0 12px 40px #0002,
    0 2px 6px #0001;
  overflow: hidden;
}
.palette::backdrop {
  background: #000a;
}
.commands {
  border: 0;
  border-radius: 0;
  width: 100%;
}
.search {
  padding: 0 14px;
  height: 50px;
  gap: 10px;
  border-bottom: var(--line);
}
.search input {
  height: 100%;
  min-width: 0;
  padding: 0;
  outline: none;
}
.search button {
  display: flex;
  background: none;
  border: 0;
  padding: 3px;
  border-radius: 6px;
}
.search button:hover kbd {
  background: var(--chrome);
  color: var(--foreground);
}
.commands svg {
  width: 19px;
  height: 19px;
  color: var(--muted-foreground);
  opacity: 1;
}
.commands [role="listbox"] {
  max-height: min(552px, 80dvh - 90px);
  overflow: auto;
  overscroll-behavior: contain;
  padding: 0;
  scrollbar-width: thin;
}
.commands [role="listbox"] [role="group"] {
  margin: 0;
  padding: 8px;
  border: none;
}
.commands [role="group"]:has([role="option"]:not([hidden])) ~ [role="group"] {
  border-top: var(--line);
}
.commands [role="group"]::before {
  padding: 3px 8px 5px;
  font-weight: 600;
}
.commands [role="option"]:not([hidden]) {
  padding: 10px 8px;
  gap: 12px;
  cursor: pointer;
  font-weight: 550;
  border-radius: 7px;
}
.commands [data-active="true"] {
  background: #f3f4f5;
}
.commands [data-active="true"] svg {
  color: var(--foreground);
}
.commands [data-empty] {
  padding-block: 40px;
}
.commands kbd {
  letter-spacing: 0;
}
.palette kbd {
  font-size: 11px;
  background: white;
  border: var(--line);
  border-radius: 4px;
}
footer {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 16px;
  height: 36px;
  font-size: 12px;
  color: var(--muted-foreground);
  background: #fafafa;
  border-top: var(--line);
}
footer span {
  margin: 0 12px 0 3px;
}
@media (max-width: 540px) {
  .search {
    gap: 8px;
    padding-inline: 10px;
  }
  .search input {
    font-size: 13px;
  }
}
</style>
