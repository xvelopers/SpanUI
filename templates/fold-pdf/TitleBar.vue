<script setup lang="ts">
import {
  Compass,
  Command,
  Search,
  SlidersHorizontal,
  PanelLeft,
  Wrench,
  FolderOpen,
  CircleHelp,
} from "@lucide/vue"
import Brand from "./Brand.vue"
import Button from "./spanui/components/button.vue"
import DropdownMenu from "./spanui/components/dropdown-menu.vue"
import MenuItem from "./spanui/components/dropdown-menu-item.vue"
import { start, tools } from "./data"
defineProps<{ discover: boolean }>()
defineEmits<{ action: [id: string]; toggle: [] }>()
</script>
<template>
  <header class="titlebar">
    <Button
      data-shell-toggle
      aria-label="Show sidebar"
      size="icon"
      variant="ghost"
      ><PanelLeft
    /></Button>
    <button
      class="home"
      aria-label="FoldPDF home"
      @click="$emit('action', 'home')"
    >
      <Brand compact />
    </button>
    <DropdownMenu aria-label="File menu">
      <template #trigger><FolderOpen /><span>File</span></template>
      <MenuItem
        v-for="item in start"
        :key="item.id"
        @click="$emit('action', item.id)"
        ><component :is="item.icon" />{{ item.name }}</MenuItem
      >
    </DropdownMenu>
    <DropdownMenu aria-label="Tools menu">
      <template #trigger><Wrench /><span>Tools</span></template>
      <MenuItem
        v-for="item in tools"
        :key="item.id"
        @click="$emit('action', item.id)"
        ><component :is="item.icon" :color="item.color" />{{
          item.name
        }}</MenuItem
      >
    </DropdownMenu>
    <div class="row find">
      <Button
        variant="outline"
        class="search"
        aria-label="Search tools"
        @click="$emit('action', 'commands')"
        ><Search /><span>Search tools and commands</span><SlidersHorizontal
      /></Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Command palette"
        title="Command palette (Ctrl / ⌘ K)"
        @click="$emit('action', 'commands')"
        ><Command
      /></Button>
    </div>
    <Button
      size="icon-sm"
      variant="ghost"
      :aria-pressed="discover"
      aria-label="Toggle Discover"
      title="Discover"
      @click="$emit('toggle')"
      ><Compass
    /></Button>
    <Button
      size="icon-sm"
      variant="ghost"
      aria-label="Help"
      @click="$emit('action', 'help')"
      ><CircleHelp
    /></Button>
  </header>
</template>
<style scoped>
.pl-shell > .titlebar {
  gap: 8px;
  padding: 0 12px 0 8px;
  min-height: 42px;
  border: 0;
}
.home {
  border: none;
  padding: 0;
  background: none;
  display: flex;
  margin-left: -46px;
  margin-right: 4px;
}
.titlebar :deep(.ui-dropdown-menu) {
  background: transparent;
  color: var(--muted-foreground);
  border-color: transparent;
  font-size: 13px;
  padding: 0 9px;
}
.titlebar :deep(.ui-dropdown-menu:hover) {
  background: #fff;
}
.titlebar .ui-dropdown-menu svg {
  display: none;
}
.find {
  margin-inline: auto;
  width: min(484px, 45%);
  gap: 4px;
}
.search {
  flex: 1;
  justify-content: start;
  height: 28px;
  font-size: 12px;
  font-weight: 400;
  --btn-icon: 14px;
  --background: var(--desk);
  --btn-fg: var(--muted-foreground);
}
.search span {
  margin-right: auto;
}
.titlebar button[aria-pressed="true"] {
  background: white;
  box-shadow: var(--shadow);
}
.titlebar button[data-size="icon-sm"] {
  --btn-icon: 16px;
}
@media (max-width: 759px) {
  .home,
  .titlebar .ui-dropdown-menu span,
  .search span,
  .search svg:last-child {
    display: none;
  }
  .titlebar .ui-dropdown-menu svg {
    display: block;
  }
  .find {
    width: auto;
    margin: 0 0 0 auto;
  }
  .titlebar .search,
  .titlebar :deep(.ui-dropdown-menu) {
    padding: 0;
    justify-content: center;
    width: 30px;
    background: transparent;
    border: none;
  }
}
</style>
