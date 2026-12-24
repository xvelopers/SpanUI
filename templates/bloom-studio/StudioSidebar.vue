<script setup lang="ts">
import {
  LayoutDashboard,
  ListTodo,
  CalendarDays,
  Search,
  FolderKanban,
  Contact,
  MessageSquare,
  Images,
  Users,
  BookOpen,
  BookUser,
  ChevronDown,
  ChevronsUpDown,
  Plus,
  X,
} from "@lucide/vue"
import Sidebar from "./spanui/components/sidebar.vue"
import SidebarHeader from "./spanui/layouts/sidebar-header.vue"
import SidebarContent from "./spanui/layouts/sidebar-content.vue"
import SidebarGroup from "./spanui/layouts/sidebar-group.vue"
import SidebarGroupLabel from "./spanui/layouts/sidebar-group-label.vue"
import SidebarMenu from "./spanui/layouts/sidebar-menu.vue"
import SidebarMenuButton from "./spanui/layouts/sidebar-menu-button.vue"
import SidebarClose from "./spanui/layouts/sidebar-close.vue"
import SidebarRail from "./spanui/layouts/sidebar-rail.vue"
import SidebarFooter from "./spanui/layouts/sidebar-footer.vue"
import Avatar from "./spanui/components/avatar.vue"
import Button from "./spanui/components/button.vue"
import Badge from "./StudioBadge.vue"
import DropdownMenu from "./spanui/components/dropdown-menu.vue"
import DropdownMenuTrigger from "./spanui/components/dropdown-menu-trigger.vue"
import DropdownMenuItem from "./spanui/components/dropdown-menu-item.vue"
import { slug } from "./workspace"
import { go, panel, reviews } from "./data"

defineProps<{ section: string }>()
const groups = [
  {
    title: "",
    links: {
      Dashboard: LayoutDashboard,
      "My tasks": ListTodo,
      Calendar: CalendarDays,
      Search,
    },
  },
  {
    title: "Workspace",
    links: {
      Projects: FolderKanban,
      Clients: Contact,
      Reviews: MessageSquare,
      "Asset library": Images,
    },
  },
  {
    title: "Studio",
    links: { Teams: Users, Directory: BookUser, "Studio guide": BookOpen },
  },
]
</script>

<template>
  <Sidebar data-shell-nav="" aria-label="Application" collapsible="icon">
    <SidebarHeader>
      <svg
        class="logo"
        role="img"
        aria-label="Bloom Studio"
        viewBox="0 0 40 40"
      >
        <path
          v-for="i in 6"
          :key="i"
          d="M20 20C18 17 14.6 13.3 14.6 9.8a5.4 5.4 0 0 1 10.8 0C25.4 13.3 22 17 20 20Z"
          :transform="'rotate(' + i * 60 + ' 20 20)'"
          fill="var(--primary)"
        />
        <circle
          cx="20"
          cy="20"
          r="5.2"
          fill="#ffc21a"
          stroke="white"
          stroke-width="1.5"
        />
      </svg>
      <span class="grow">
        <b class="truncate">Bloom Studio</b>
        <small>Creative studio</small>
      </span>
      <Badge variant="secondary" data-desktop-only>Pro</Badge>
      <SidebarClose><X /></SidebarClose>
    </SidebarHeader>
    <SidebarMenu variant="actions">
      <DropdownMenu>
        <DropdownMenuTrigger
          variant="default"
          class="create"
          aria-label="Create"
          title="Create"
        >
          <Plus />
          <span>Create</span>
          <ChevronDown />
        </DropdownMenuTrigger>
        <DropdownMenuItem
          v-for="action in ['New project', 'New team']"
          :key="action"
          data-close-nav=""
          @click="panel = action"
        >
          {{ action }}
        </DropdownMenuItem>
      </DropdownMenu>
    </SidebarMenu>
    <SidebarContent aria-label="Sections">
      <SidebarGroup v-for="group in groups" :key="group.title">
        <SidebarGroupLabel v-if="group.title">{{
          group.title
        }}</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuButton
            v-for="(icon, label) in group.links"
            :key="label"
            :aria-label="label"
            :title="label"
            :aria-current="label === section ? 'page' : undefined"
            @click="go(slug(label))"
          >
            <component :is="icon" />
            <span>{{ label }}</span>
            <span v-if="label === 'Reviews'" class="end">
              {{ reviews.length }}
            </span>
          </SidebarMenuButton>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter variant="profile">
      <Button
        variant="ghost"
        data-close-nav=""
        class="profile"
        title="Maya Chen"
        aria-label="Maya Chen"
        @click="panel = 'Account'"
      >
        <Avatar alt="Maya Chen" fallback="MC" />
        <span class="grow">
          Maya Chen
          <small>Creative director</small>
        </span>
        <ChevronsUpDown />
      </Button>
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>

<style scoped>
.logo {
  flex: none;
  width: 40px;
  max-width: 100%;
  height: auto;
  aspect-ratio: 1;
  background: white;
  border: 1px solid #e4e6e5;
  border-radius: 25%;
  box-shadow: 0 1px 2px rgb(0 0 0 / 6%);
}
.end {
  font-size: 12px;
}
</style>
