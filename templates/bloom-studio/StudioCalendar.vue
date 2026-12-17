<script lang="ts">
import { reactive } from "vue"
import { timestamp, projects } from "./data"
const day = (offset = 0) => timestamp(-offset).slice(0, 10)
const events = reactive([
  {
    id: 1,
    title: "Creative direction meeting",
    date: day(),
    time: "09:30",
    project: "BLM-124",
  },
  {
    id: 2,
    title: "Review website concepts",
    date: day(),
    time: "14:00",
    project: "BLM-122",
  },
  {
    id: 3,
    title: "Solstice location shoot",
    date: day(1),
    time: "10:00",
    project: "BLM-123",
  },
  {
    id: 4,
    title: "Print proof review",
    date: day(3),
    time: "13:00",
    project: "BLM-119",
  },
  {
    id: 5,
    title: "Campaign screening",
    date: day(5),
    time: "15:30",
    project: "BLM-120",
  },
])
</script>
<script setup lang="ts">
import { computed, ref } from "vue"
import { Plus, Pencil, CalendarDays } from "@lucide/vue"
import StudioDialog from "./StudioDialog.vue"
import SplitLayout from "./spanui/layouts/split-layout.vue"
import StudioCard from "./StudioCard.vue"
import Calendar from "./spanui/components/calendar.vue"
import Button from "./spanui/components/button.vue"
import Label from "./spanui/components/label.vue"
import Input from "./spanui/components/input.vue"
import Select from "./spanui/components/select.vue"
const selected = ref(day())
const calendarKey = ref(0)
function goToDate(date: string) {
  selected.value = date
  calendarKey.value++
}
const draft = ref<(typeof events)[number]>()
const sorted = computed(() =>
  [...events].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
)
const agenda = computed(() =>
  sorted.value.filter((e) => e.date === selected.value)
)
const upcoming = computed(() =>
  [
    ...new Set(
      sorted.value.map((e) => e.date).filter((date) => date > selected.value)
    ),
  ].slice(0, 4)
)
const title = (date: string) =>
  new Date(date + "T12:00").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
function save() {
  const e = draft.value
  if (!e?.title.trim()) return
  e.title = e.title.trim()
  if (e.id) Object.assign(events.find((row) => row.id === e.id)!, e)
  else events.push({ ...e, id: Date.now() })
  goToDate(e.date)
  draft.value = undefined
}
function remove() {
  const index = events.findIndex((e) => e.id === draft.value?.id)
  if (index >= 0) events.splice(index, 1)
  draft.value = undefined
}
</script>
<template>
  <SplitLayout>
    <template #left>
      <div class="picker">
        <div class="row">
          <h2>Calendar</h2>
          <Button
            class="end"
            variant="outline"
            size="sm"
            @click="goToDate(day())"
          >
            Today
          </Button>
        </div>
        <Calendar :key="calendarKey" lang="en-GB">
          <input
            type="hidden"
            :value="selected"
            @change="selected = ($event.target as HTMLInputElement).value"
          />
          <div data-calendar></div>
        </Calendar>
      </div>
    </template>
    <div class="intro row">
      <div class="grow">
        <h1>{{ title(selected) }}</h1>
        <p>
          {{ agenda.length }}
          {{ agenda.length === 1 ? "event" : "events" }} scheduled
        </p>
      </div>
      <Button
        size="lg"
        @click="
          draft = {
            id: 0,
            title: '',
            date: selected,
            time: '10:00',
            project: projects[0].id,
          }
        "
      >
        <Plus />
        New event
      </Button>
    </div>
    <StudioCard>
      <div v-for="e in agenda" :key="e.id" class="row event">
        <b>{{ e.time }}</b>
        <span class="grow">
          {{ e.title }}
          <small>
            <a :href="'#/projects/' + e.project">
              {{ projects.find((p) => p.id === e.project)?.title }}
            </a>
          </small>
        </span>
        <Button
          variant="ghost"
          size="icon"
          :aria-label="'Edit ' + e.title"
          @click="draft = { ...e }"
        >
          <Pencil />
        </Button>
      </div>
      <p v-if="!agenda.length" class="event">No events on this day.</p>
    </StudioCard>
    <template v-if="upcoming.length">
      <h2 class="upcoming">Upcoming</h2>
      <Button
        v-for="date in upcoming"
        :key="date"
        variant="ghost"
        class="next"
        @click="goToDate(date)"
      >
        <CalendarDays />
        <span>{{ title(date) }}</span>
        <small class="end truncate">
          {{ sorted.find((e) => e.date === date)?.title }}
        </small>
      </Button>
    </template>
  </SplitLayout>
  <StudioDialog
    v-if="draft"
    :title="draft.id ? 'Edit event' : 'New event'"
    @close="draft = undefined"
  >
    <form @submit.prevent="save">
      <Label for="event">Event name</Label>
      <Input
        id="event"
        v-model="draft.title"
        required
        autofocus
        maxlength="100"
      />
      <Label for="event-project">Project</Label>
      <Select
        id="event-project"
        :items="projects.map((p) => ({ label: p.title, value: p.id }))"
        v-model="draft.project"
      />
      <Label for="date">Date</Label>
      <Input id="date" type="date" v-model="draft.date" required />
      <Label for="time">Time</Label>
      <Input type="time" id="time" v-model="draft.time" required />
      <div class="row">
        <Button v-if="draft.id" variant="outline" @click="remove">
          Remove event
        </Button>
        <Button type="submit" class="end" :disabled="!draft.title.trim()">
          Save event
        </Button>
      </div>
    </form>
  </StudioDialog>
</template>
<style scoped>
.picker {
  padding: 0 var(--gutter) 16px;
}
.picker .row {
  margin-bottom: 16px;
}
.ui-calendar,
[data-calendar] {
  width: 100%;
}
.event {
  padding: 18px;
  gap: 16px;
  overflow-wrap: anywhere;
}
.event b {
  color: var(--primary);
}
.event + .event {
  border-top: var(--studio-divider);
}
.event small {
  margin-top: 4px;
}
.upcoming {
  margin: 28px 0 12px;
}
#app .next {
  display: flex;
  width: 100%;
  height: auto;
  min-height: 44px;
  justify-content: start;
  flex-wrap: wrap;
}
</style>
