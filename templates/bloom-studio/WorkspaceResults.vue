<script setup lang="ts">
import { computed } from "vue"
import {
  FolderKanban,
  Contact,
  ListChecks,
  MessagesSquare,
  Images,
  Users,
  BookUser,
  ChevronRight,
  Download,
} from "@lucide/vue"
import Records from "./Records.vue"
import Badge from "./StudioBadge.vue"
import Avatar from "./spanui/components/avatar.vue"
import Button from "./spanui/components/button.vue"
import { initials, dateLabel } from "./data"
import { type Entry, type Kind, openEntry, download } from "./workspace"

const props = defineProps<{ rows: Entry[]; kind?: Kind; label: string }>()
const icons = {
  Project: FolderKanban,
  Client: Contact,
  Task: ListChecks,
  Review: MessagesSquare,
  Asset: Images,
  Team: Users,
  Person: BookUser,
}
const detailLabel = computed(
  () =>
    ({
      Task: "Priority",
      Review: "Status",
      Client: "Projects",
      Asset: "Format",
      Person: "Role",
      Team: "Members",
      Project: "Stage",
    })[props.kind!] || "Details"
)
const columns = computed(() => {
  const cols: {
    key: keyof Entry
    label: string
    width: string
    minWidth?: number
  }[] = [{ key: "name", label: "Name", width: props.kind ? "41%" : "45%" }]
  if (!props.kind) cols.push({ key: "kind", label: "Type", width: "18%" })
  else if (props.kind !== "Person")
    cols.push({
      key: "owner",
      label: "Project lead",
      width: "18%",
      minWidth: 565,
    })
  cols.push({
    key: "detail",
    label: detailLabel.value,
    width: "18%",
    minWidth: props.kind === "Person" ? 0 : 405,
  })
  if (props.kind)
    cols.push({
      key: "modified",
      label: props.kind === "Person" ? "Added" : "Updated",
      width: "17%",
      minWidth: props.kind === "Person" ? 450 : 685,
    })
  return cols
})
</script>
<template>
  <Records
    :rows="rows"
    :label="label"
    :external-search="!kind"
    :columns="columns"
    :facet-label="detailLabel"
    facet="detail"
    :choices="[...new Set(rows.map((r) => r.detail))]"
    initial="name"
    @open="openEntry"
  >
    <template #toolbar><slot name="toolbar" /></template>
    <template #default="{ item, column }">
      <div v-if="column === 'name'" class="row identity">
        <Avatar
          v-if="item.kind === 'Person'"
          :alt="item.name"
          :fallback="initials(item.name)"
        />
        <span v-else class="tile" :class="item.kind">
          <component :is="icons[item.kind]" />
        </span>
        <span class="grow">
          <Button
            variant="link"
            class="name truncate"
            :title="item.name"
            @click.stop="openEntry(item)"
          >
            {{ item.name }}
          </Button>
          <small v-if="item.context" class="truncate" :title="item.context">
            {{ item.context }}
          </small>
        </span>
      </div>
      <Badge
        v-else-if="column === 'detail'"
        variant="secondary"
        :class="item.detail"
      >
        {{ item.detail }}
      </Badge>
      <small v-else-if="column === 'modified'">
        {{ dateLabel(item.modified).split(" ")[0] }}
      </small>
      <template v-else>{{ item[column] || "—" }}</template>
    </template>
    <template #actions="{ item }">
      <div class="row actions" @click.stop>
        <slot name="actions" :item="item" />
        <Button
          v-if="item.file"
          size="icon-sm"
          variant="ghost"
          :aria-label="'Download ' + item.name"
          @click="download(item.file)"
        >
          <Download />
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          :aria-label="'Open ' + item.name"
          @click="openEntry(item)"
        >
          <ChevronRight />
        </Button>
      </div>
    </template>
    <template #empty>
      <slot name="empty">No matches found. Try a different filter.</slot>
    </template>
  </Records>
</template>
<style scoped>
.identity {
  gap: 12px;
  min-width: 175px;
}
.identity .grow {
  width: 0;
}
#app .name {
  display: block;
  max-width: 100%;
  height: auto;
  text-align: left;
  border: 0;
  padding: 0;
  color: inherit;
  font: inherit;
  font-weight: 500;
}
.name:hover {
  color: var(--primary);
  text-decoration: underline;
}
.actions {
  justify-content: flex-end;
  color: var(--soft);
}
.tile.Review,
.tile.Team {
  background: #e8f5fe;
  color: #0074bc;
}
.tile.Task {
  background: #fff5e5;
  color: #c26200;
}
.tile.Asset {
  background: #f2ecfc;
  color: #7742ab;
}
#app .ui-badge.Overdue {
  color: #bb222a;
  background: #ffe8eb;
}
#app .ui-badge.High,
#app .ui-badge.Pending {
  color: #964500;
  background: #fff2cf;
}
:deep(.ui-table .empty) {
  white-space: normal;
}
@container (max-width:600px) {
  .identity {
    min-width: 138px;
    gap: 6px;
  }
  .identity .tile {
    display: none;
  }
}
</style>
