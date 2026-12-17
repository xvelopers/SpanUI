<script setup lang="ts">
import { computed, reactive, ref } from "vue"
import { Search, SlidersHorizontal, RotateCcw } from "@lucide/vue"
import SplitLayout from "./spanui/layouts/split-layout.vue"
import WorkspaceResults from "./WorkspaceResults.vue"
import Button from "./spanui/components/button.vue"
import Field from "./spanui/components/field.vue"
import FieldLabel from "./spanui/components/field-label.vue"
import InputGroup from "./spanui/components/input-group.vue"
import Input from "./spanui/components/input.vue"
import Select from "./spanui/components/select.vue"
import Badge from "./StudioBadge.vue"
import { go, projects, options, stages } from "./data"
import { entries, kinds } from "./workspace"

const props = defineProps<{ params: URLSearchParams }>()
const clients = computed(() =>
  [...new Set(projects.map((p) => p.client).filter(Boolean))].sort()
)
const leads = computed(() =>
  [...new Set(projects.map((p) => p.lead).filter(Boolean))].sort()
)
const filters = computed(
  () =>
    [
      { key: "kind", label: "Search in", all: "All types", values: [...kinds] },
      {
        key: "client",
        label: "Client",
        all: "All clients",
        values: clients.value,
      },
      {
        key: "stage",
        label: "Project stage",
        all: "All stages",
        values: stages,
      },
      {
        key: "lead",
        label: "Project lead",
        all: "All leads",
        values: leads.value,
      },
    ] as const
)
const applied = {
  q: props.params.get("q") ?? "",
  kind: "",
  client: "",
  stage: "",
  lead: "",
}
for (const f of filters.value) applied[f.key] = props.params.get(f.key) ?? ""
const form = reactive({ ...applied })
const expanded = ref(false)
const active = Object.values(applied).filter(Boolean)
const matches = computed(() => {
  const words = applied.q.toLowerCase().trim().split(/\s+/)
  return entries.value.filter((r) => {
    if (applied.kind && r.kind !== applied.kind) return false
    if (applied.client && r.project?.client !== applied.client) return false
    if (applied.stage && r.project?.stage !== applied.stage) return false
    if (applied.lead && r.project?.lead !== applied.lead) return false
    const text = [
      r.id,
      r.name,
      r.owner,
      r.context,
      r.detail,
      r.kind,
      r.keywords,
      r.project?.client,
    ]
      .join(" ")
      .toLowerCase()
    return words.every((w) => text.includes(w))
  })
})
function submit(reset = false) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(form)) {
    if (reset) form[key as keyof typeof form] = ""
    else if (value.trim()) params.set(key, value.trim())
  }
  expanded.value = false
  go("search" + (params.size ? "?" + params : ""))
}
</script>
<template>
  <SplitLayout>
    <template #left>
      <form class="filters" role="search" @submit.prevent="submit()">
        <div class="row">
          <h2>Search filters</h2>
          <Button class="end" variant="ghost" size="sm" @click="submit(true)">
            <RotateCcw />
            Reset
          </Button>
        </div>
        <Field>
          <FieldLabel for="query">Keywords</FieldLabel>
          <InputGroup>
            <Search />
            <Input
              id="query"
              type="search"
              v-model="form.q"
              placeholder="Name, project ID or keyword"
            />
          </InputGroup>
        </Field>
        <div class="advanced" :class="{ expanded }" id="search-filters">
          <Field v-for="f in filters" :key="f.key">
            <FieldLabel :for="f.key">{{ f.label }}</FieldLabel>
            <Select
              :id="f.key"
              v-model="form[f.key]"
              :items="[{ label: f.all, value: '' }, ...options([...f.values])]"
            />
          </Field>
        </div>
        <div class="row">
          <Button
            variant="outline"
            class="toggle"
            size="lg"
            aria-controls="search-filters"
            :aria-expanded="expanded"
            @click="expanded = !expanded"
          >
            <SlidersHorizontal />
            Filters
          </Button>
          <Button type="submit" class="grow" size="lg">
            <Search />
            Search
          </Button>
        </div>
      </form>
    </template>
    <div class="intro">
      <div class="row">
        <h1>Search results</h1>
        <Badge variant="secondary" role="status">{{ matches.length }}</Badge>
      </div>
      <p v-if="!active.length">
        Browse projects, clients, tasks, reviews, assets and people.
      </p>
      <p v-else>Results for {{ active.join(" · ") }}</p>
    </div>
    <WorkspaceResults :rows="matches" label="Search results">
      <template #toolbar>
        <h2>{{ active.length ? "Matches" : "All records" }}</h2>
      </template>
      <template #empty>
        No matches found.
        <Button variant="link" @click="submit(true)">Clear filters</Button>
      </template>
    </WorkspaceResults>
  </SplitLayout>
</template>
<style scoped>
.filters,
.advanced {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
}
.filters {
  padding: 0 var(--gutter) 24px;
}
#app .filters :deep(.ui-select),
.ui-input-group {
  width: 100%;
  height: 36px;
}
#app .ui-input-group .ui-input {
  box-shadow: none;
  padding: 0;
  outline: 0;
}
#app .toggle {
  display: none;
}
.intro p {
  overflow-wrap: anywhere;
}
@container (max-width:800px) {
  .filters {
    gap: 12px;
    padding-bottom: 16px;
  }
  #app .toggle {
    display: inline-flex;
  }
  .advanced {
    grid-template-columns: repeat(auto-fit, minmax(min(210px, 100%), 1fr));
    gap: 12px;
  }
  .advanced:not(.expanded) {
    display: none;
  }
}
</style>
