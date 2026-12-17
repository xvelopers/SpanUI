<script setup lang="ts">
import { ref, computed } from "vue"
import Button from "./spanui/components/button.vue"
import StudioDialog from "./StudioDialog.vue"
import Input from "./spanui/components/input.vue"
import Label from "./spanui/components/label.vue"
import { pages, slug } from "./workspace"
import { go, panel, projects, teams, selectedTeam, makeProject } from "./data"

const query = ref("")
const results = computed(() =>
  [
    ...pages.map((label) => ({
      label,
      path: slug(label),
    })),
    ...projects.map((d) => ({
      label: d.title + " · " + d.id,
      path: "projects/" + d.id,
    })),
    ...teams.map((t, index) => ({
      label: "Team · " + t.name,
      path: "teams",
      index,
    })),
  ].filter((r) => r.label.toLowerCase().includes(query.value.toLowerCase()))
)
const name = ref("")
function create() {
  if (!name.value.trim()) return
  if (panel.value === "New project") {
    const item = makeProject(name.value.trim(), 113 + projects.length)
    projects.unshift(item)
    go("projects/" + item.id)
  } else {
    teams.unshift({
      name: name.value.trim(),
      description: "",
      members: [],
      age: "just now",
    })
    selectedTeam.value = 0
    go("teams")
  }
  closePanel()
}
function closePanel() {
  panel.value = query.value = name.value = ""
}
function jump(result: { index?: number; path: string }) {
  if (result.index !== undefined) selectedTeam.value = result.index
  go(result.path)
  closePanel()
}
</script>
<template>
  <StudioDialog v-if="panel" :title="panel" @close="closePanel">
    <form v-if="panel.startsWith('New ')" @submit.prevent="create">
      <Label for="name">
        {{ panel === "New team" ? "Team name" : "Project title" }}
      </Label>
      <Input id="name" v-model="name" required autofocus maxlength="70" />
      <Button type="submit" :disabled="!name.trim()">Create</Button>
    </form>
    <template v-else-if="panel === 'Search'">
      <Input
        v-model="query"
        type="search"
        placeholder="Search pages, projects and teams"
        aria-label="Search"
        autofocus
      />
      <div class="results">
        <Button
          v-for="r in results"
          :key="r.label"
          variant="ghost"
          @click="jump(r)"
        >
          {{ r.label }}
        </Button>
        <p v-if="!results.length">No matches found.</p>
      </div>
    </template>
    <div v-else>
      <b>Maya Chen</b>
      <p>Creative director · Bloom Studio</p>
    </div>
  </StudioDialog>
</template>
<style scoped>
.results {
  display: grid;
  overflow: auto;
  max-height: 50vh;
  gap: 2px;
  grid-template-columns: minmax(0, 1fr);
}
#app .results button {
  justify-content: start;
  overflow: hidden;
}
</style>
