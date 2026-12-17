<script setup lang="ts">
import { ref, computed } from "vue"
import {
  Users,
  UserPlus,
  Pencil,
  Search,
  Plus,
  Crown,
  Ellipsis,
} from "@lucide/vue"
import Avatar from "./spanui/components/avatar.vue"
import Badge from "./StudioBadge.vue"
import Button from "./spanui/components/button.vue"
import InputGroup from "./spanui/components/input-group.vue"
import Input from "./spanui/components/input.vue"
import StudioDialog from "./StudioDialog.vue"
import Label from "./spanui/components/label.vue"
import Select from "./spanui/components/select.vue"
import DropdownMenu from "./spanui/components/dropdown-menu.vue"
import DropdownMenuTrigger from "./spanui/components/dropdown-menu-trigger.vue"
import DropdownMenuItem from "./spanui/components/dropdown-menu-item.vue"
import SplitLayout from "./spanui/layouts/split-layout.vue"
import Records from "./Records.vue"
import {
  teams,
  selectedTeam,
  panel,
  initials,
  roles,
  options,
  type Member,
} from "./data"
const team = computed(() => teams[selectedTeam.value])
const filter = ref("")
const columns = [
  { key: "name", label: "Name", width: "32%" },
  { key: "role", label: "Role", width: "23%" },
  { key: "description", label: "Description", width: "22%" },
  { key: "added", label: "Added", width: "18%" },
] as const
const form = ref(""),
  name = ref(""),
  description = ref(""),
  role = ref(""),
  editing = ref<Member>()
function open(action: string, member?: Member) {
  form.value = action
  editing.value = member
  const source = action === "Edit team" ? team.value : member
  name.value = source?.name ?? ""
  description.value = source?.description ?? ""
  role.value = member?.role ?? "Designer"
}
function newTeam() {
  filter.value = ""
  panel.value = "New team"
}
function save() {
  if (!name.value.trim()) return
  const values = {
    name: name.value.trim(),
    description: description.value.trim(),
  }
  if (form.value === "Edit team") Object.assign(team.value, values)
  else if (editing.value)
    Object.assign(editing.value, values, { role: role.value })
  else
    team.value.members.push({
      ...values,
      id: "ST-" + String(Date.now()).slice(-5),
      role: role.value,
      added: 0,
    })
  form.value = ""
}
</script>
<template>
  <SplitLayout class="teams">
    <template #left>
      <div class="row team-heading">
        <h2>Teams</h2>
        <p>{{ teams.length }}</p>
        <Button class="end" @click="newTeam">
          <Plus />
          New team
        </Button>
      </div>
      <InputGroup>
        <Search />
        <Input
          v-model="filter"
          type="search"
          aria-label="Filter teams"
          placeholder="Filter teams"
        />
      </InputGroup>
      <div class="team-list">
        <Button
          v-for="(t, i) in teams"
          v-show="t.name.toLowerCase().includes(filter.toLowerCase())"
          :key="i"
          variant="ghost"
          :aria-pressed="t === team"
          @click="selectedTeam = i"
        >
          <Avatar :alt="t.name" :fallback="initials(t.name)" />
          <span class="grow">
            <span class="truncate">{{ t.name }}</span>
            <small class="truncate">
              <template v-if="t.members.length">
                {{ t.members.length }}
                {{ t.members.length === 1 ? "member" : "members" }} ·
              </template>
              Created
              <u>{{ t.age }}</u>
            </small>
          </span>
        </Button>
        <p
          v-if="
            !teams.some((t) =>
              t.name.toLowerCase().includes(filter.toLowerCase())
            )
          "
        >
          No teams found
        </p>
      </div>
    </template>
    <div class="intro row">
      <div class="grow">
        <div class="row">
          <h1>{{ team.name }}</h1>
          <Badge variant="secondary">
            <Users />
            {{ team.members.length }}
            {{ team.members.length === 1 ? "member" : "members" }}
          </Badge>
        </div>
        <p>{{ team.description }}</p>
        <small>
          Created
          <u>{{ team.age }}</u>
        </small>
      </div>
      <Button variant="outline" size="lg" @click="open('Edit team')">
        <Pencil />
        Edit team
      </Button>
      <Button size="lg" @click="open('Add members')">
        <UserPlus />
        Add members
      </Button>
    </div>
    <Records
      :key="selectedTeam"
      :rows="team.members"
      :columns="[...columns]"
      facet="role"
      :choices="roles"
      initial="role"
    >
      <template #default="{ item, column }">
        <div v-if="column === 'name'" class="row person">
          <Avatar :alt="item.name" :fallback="initials(item.name)" />
          <span>
            {{ item.name }}
            <small>{{ item.id }}</small>
          </span>
        </div>
        <Badge
          v-else-if="column === 'role'"
          variant="secondary"
          :class="item.role"
        >
          <Crown v-if="item.role === 'Lead'" />
          {{ item.role }}
        </Badge>
        <u v-else-if="column === 'added'">
          {{
            item.added === 30
              ? "a month ago"
              : item.added
                ? item.added + " days ago"
                : "just now"
          }}
        </u>
        <p v-else>{{ item.description || "—" }}</p>
      </template>
      <template #actions="{ item }">
        <DropdownMenu>
          <DropdownMenuTrigger
            variant="ghost"
            size="icon"
            :aria-label="'Manage ' + item.name"
          >
            <Ellipsis />
          </DropdownMenuTrigger>
          <DropdownMenuItem @click="open('Edit member', item)">
            Edit member
          </DropdownMenuItem>
          <DropdownMenuItem
            @click="team.members = team.members.filter((m) => m.id !== item.id)"
          >
            Remove member
          </DropdownMenuItem>
        </DropdownMenu>
      </template>
    </Records>
  </SplitLayout>
  <StudioDialog v-if="form" :title="form" @close="form = ''">
    <form @submit.prevent="save">
      <Label for="team-name">Name</Label>
      <Input id="team-name" v-model="name" required autofocus maxlength="60" />
      <Label for="description">Description</Label>
      <Input id="description" v-model="description" />
      <template v-if="form !== 'Edit team'">
        <Label for="role">Role</Label>
        <Select id="role" v-model="role" :items="options(roles)" />
      </template>
      <Button type="submit" :disabled="!name.trim()">Save</Button>
    </form>
  </StudioDialog>
</template>

<style scoped>
.team-heading {
  margin: 0 var(--gutter) 12px;
}
#app .teams .ui-input-group {
  height: 36px;
  flex: none;
  margin: 0 var(--gutter) 16px;
  padding: 0 12px;
}
#app .ui-input-group .ui-input {
  padding: 0;
  box-shadow: none;
  outline: 0;
}
.team-list {
  overflow: auto;
  padding: 0 24px 16px 16px;
  scrollbar-width: thin;
  scrollbar-gutter: stable;
}
#app .team-list .ui-button {
  height: 56px;
  width: 100%;
  justify-content: start;
  text-align: left;
  gap: 12px;
  padding: 0 12px;
  border: 0;
  border-radius: 10px;
  margin-bottom: 4px;
}
#app .team-list .ui-avatar {
  height: 36px;
  width: 36px;
  font-size: 12px;
}
#app .team-list [aria-pressed="true"] {
  background: #e6f4f2;
  color: #003e38;
}
#app .team-list [aria-pressed="true"] .ui-avatar {
  background: var(--primary);
  color: white;
}
.teams .intro .row {
  flex-wrap: wrap;
}
.members .person {
  gap: 12px;
}
#app .members .ui-avatar {
  background: #f5f5f5;
  color: inherit;
  font-size: 12px;
  border-radius: 50%;
}
@container (max-width: 925px) {
  .team-list {
    padding-inline: 8px;
  }
}
@container (max-width: 800px) {
  .team-list {
    display: flex;
    gap: 6px;
    padding: 0 12px 10px;
    overflow-x: auto;
  }
  #app .team-list .ui-button {
    width: auto;
    max-width: 230px;
    height: 46px;
    gap: 8px;
    margin: 0;
  }
  .team-list small {
    display: none;
  }
}
</style>
