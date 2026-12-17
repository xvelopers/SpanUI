<script setup lang="ts" generic="T extends { id: string }">
import { ref, computed, watch, onMounted, onUnmounted } from "vue"
import {
  CirclePlus,
  Settings2,
  RefreshCw,
  ChevronsUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Check,
} from "@lucide/vue"
import Button from "./spanui/components/button.vue"
import Table from "./spanui/components/table.vue"
import Input from "./spanui/components/input.vue"
import Select from "./spanui/components/select.vue"
import DropdownMenu from "./spanui/components/dropdown-menu.vue"
import DropdownMenuTrigger from "./spanui/components/dropdown-menu-trigger.vue"
import DropdownMenuItem from "./spanui/components/dropdown-menu-item.vue"
import { options } from "./data"
defineEmits<{ open: [item: T] }>()
const props = defineProps<{
  rows: T[]
  columns: {
    key: keyof T & string
    label: string
    width: string
    minWidth?: number
  }[]
  label?: string
  externalSearch?: boolean
  facetLabel?: string
  facet: keyof T & string
  choices: string[]
  initial: keyof T & string
  projects?: boolean
}>()
const tableLabel = computed(
  () => props.label ?? (props.projects ? "Projects" : "Members")
)
const searchLabel = computed(() => "Search " + tableLabel.value.toLowerCase())
const query = ref(""),
  choice = ref(""),
  month = ref("Any date")
const sort = ref<string>(props.initial),
  desc = ref(!!props.projects)
const root = ref<HTMLElement>()
const width = ref(Infinity)
const overrides = ref<Record<string, boolean>>({})
let observer: ResizeObserver | undefined
onMounted(() => {
  if (!props.columns.some((c) => c.minWidth)) return
  observer = new ResizeObserver(
    ([entry]) => (width.value = entry.contentRect.width)
  )
  observer.observe(root.value!)
})
onUnmounted(() => observer?.disconnect())
const page = ref(1),
  size = ref(props.projects ? "20" : "10")
const visible = computed(() =>
  props.columns.filter(
    (c) => overrides.value[c.key] ?? width.value >= (c.minWidth ?? 0)
  )
)
const months = computed(() => [
  "Any date",
  ...new Set(props.rows.map((r) => String(r[props.initial]).slice(0, 7))),
])
const filtered = computed(() => {
  const value = (r: T) => String(r[sort.value as keyof T] ?? "")
  return props.rows
    .filter(
      (r) =>
        (!choice.value || r[props.facet] === choice.value) &&
        (month.value === "Any date" ||
          String(r[props.initial]).startsWith(month.value)) &&
        [
          r.id,
          "context" in r ? r.context : "",
          ...props.columns.map((c) => r[c.key]),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.value.toLowerCase().trim())
    )
    .sort(
      (a, b) =>
        value(a).localeCompare(value(b), "en", { numeric: true }) *
        (desc.value ? -1 : 1)
    )
})
const last = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / Number(size.value)))
)
watch([query, choice, month, size, sort, desc], () => (page.value = 1))
watch(last, (n) => (page.value = Math.min(n, page.value)))
const shown = computed(() =>
  filtered.value.slice(
    (page.value - 1) * Number(size.value),
    page.value * Number(size.value)
  )
)
function sortBy(key: string) {
  desc.value = sort.value === key ? !desc.value : false
  sort.value = key
}
function reset() {
  query.value = choice.value = ""
  month.value = "Any date"
  overrides.value = {}
  sort.value = props.initial
  desc.value = !!props.projects
  size.value = props.projects ? "20" : "10"
  page.value = 1
}
</script>
<template>
  <div
    ref="root"
    class="records"
    :class="{ members: !projects, catalog: !!label }"
  >
    <div class="toolbar row">
      <slot name="toolbar" />
      <Input
        v-if="!externalSearch"
        v-model="query"
        type="search"
        :placeholder="projects ? 'Search' : searchLabel"
        :aria-label="searchLabel"
      />
      <DropdownMenu v-if="!externalSearch && choices.length">
        <DropdownMenuTrigger class="dashed">
          <CirclePlus />
          {{ choice || facetLabel || (projects ? "Stage" : "Role") }}
        </DropdownMenuTrigger>
        <DropdownMenuItem
          v-for="item in ['', ...choices]"
          :key="item"
          @click="choice = item"
        >
          {{ item || "Show all" }}
          <Check v-if="item === choice" />
        </DropdownMenuItem>
      </DropdownMenu>
      <Select
        v-if="projects"
        v-model="month"
        class="dashed"
        :items="options(months)"
        aria-label="Modified month"
      />
      <Button
        v-if="projects"
        class="end"
        variant="outline"
        size="icon"
        aria-label="Reset view"
        @click="reset"
      >
        <RefreshCw />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger :class="{ end: !projects }">
          <Settings2 />
          View
        </DropdownMenuTrigger>
        <DropdownMenuItem
          v-for="col in columns.slice(1)"
          :key="col.key"
          @click="overrides[col.key] = !visible.includes(col)"
        >
          {{ col.label }}
          <Check v-if="visible.includes(col)" />
        </DropdownMenuItem>
      </DropdownMenu>
    </div>
    <Table>
      <table :aria-label="tableLabel">
        <thead>
          <tr>
            <th
              v-for="col in visible"
              :key="col.key"
              :style="{
                width:
                  visible.length === columns.length ? col.width : undefined,
              }"
              :aria-sort="
                sort === col.key
                  ? desc
                    ? 'descending'
                    : 'ascending'
                  : undefined
              "
            >
              <Button variant="ghost" @click="sortBy(col.key)">
                {{ col.label }}
                <ChevronsUpDown v-if="sort !== col.key" />
                <ArrowDown v-else-if="desc" />
                <ArrowUp v-else />
              </Button>
            </th>
            <th v-if="!projects" aria-label="Actions"></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in shown"
            :key="item.id"
            :class="{ overdue: 'overdue' in item && item.overdue }"
            @click="$emit('open', item)"
          >
            <td v-for="col in visible" :key="col.key">
              <slot :item="item" :column="col.key">{{ item[col.key] }}</slot>
            </td>
            <td v-if="!projects"><slot name="actions" :item="item" /></td>
          </tr>
          <tr v-if="!shown.length">
            <td :colspan="visible.length + (projects ? 0 : 1)" class="empty">
              <slot name="empty">No results</slot>
            </td>
          </tr>
        </tbody>
      </table>
    </Table>
    <footer class="row">
      <p>{{ filtered.length }} {{ filtered.length === 1 ? "row" : "rows" }}</p>
      <span class="row end">
        Rows per page
        <Select
          v-model="size"
          aria-label="Rows per page"
          :items="options(['5', '10', '20', '50'])"
        />
      </span>
      <span>Page {{ page }} of {{ last }}</span>
      <span class="row">
        <Button
          variant="outline"
          size="icon"
          aria-label="First page"
          :disabled="page === 1"
          @click="page = 1"
        >
          <ChevronsLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous page"
          :disabled="page === 1"
          @click="page--"
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Next page"
          :disabled="page === last"
          @click="page++"
        >
          <ChevronRight />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Last page"
          :disabled="page === last"
          @click="page = last"
        >
          <ChevronsRight />
        </Button>
      </span>
    </footer>
  </div>
</template>

<style scoped>
.records {
  min-width: 0;
}
.toolbar {
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.toolbar .ui-input {
  width: min(280px, 100%);
  height: 32px;
}
#app .toolbar :deep(.dashed) {
  border-style: dashed;
}
.toolbar :deep(.ui-select) {
  width: 150px;
}
.records .ui-table {
  border: var(--studio-divider);
  border-radius: 8px;
}
.records .ui-table th {
  height: 40px;
  padding: 0 6px;
}
#app .records th button {
  padding: 0;
  gap: 6px;
}
.records th:not([aria-sort]) svg {
  color: #707070;
}
.records tbody tr {
  height: 39px;
}
.catalog tbody tr:has(button),
.records:not(.members) tbody tr:has(a) {
  cursor: pointer;
}
.records .ui-table td {
  padding: 8px;
}
.records .overdue {
  background: #fff5f5;
}
.records .overdue:hover {
  background: #ffeaea;
}
.records .ui-table .empty {
  text-align: center;
  height: 90px;
  color: var(--soft);
}
.records footer {
  margin: 16px 8px;
  gap: 44px;
  flex-wrap: wrap;
}
.records footer :deep(.ui-select) {
  width: 70px;
}
.members .ui-input {
  width: min(260px, 100%);
}
.members tbody tr {
  height: 53px;
}
@container (max-width: 800px) {
  .records footer {
    gap: 12px;
  }
}
@container (max-width: 610px) {
  #app .toolbar .ui-input {
    width: 100%;
  }
  .records footer .end {
    margin: 0;
  }
}
@media (max-width: 530px) {
  .toolbar :deep(.ui-select) {
    width: 120px;
  }
}
</style>
