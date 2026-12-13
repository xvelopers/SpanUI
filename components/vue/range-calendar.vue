<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from "./icons"
import { computed, ref } from "vue"
import { type DateRange, type Options, iso, monthOf, calendar } from "../core/range-calendar"

const props = defineProps<Options>()
const model = defineModel<DateRange>({
  default: () => ({ start: "", end: "" }),
})
const initial = model.value.start || iso(new Date())
const cursor = ref(
  initial < (props.min ?? "")
    ? props.min!
    : initial > (props.max ?? "9999-12-31")
      ? props.max!
      : initial
)
const page = ref(monthOf(cursor.value))
const hover = ref("")
const cal = computed(() =>
  calendar(
    props,
    model.value,
    page.value,
    cursor.value,
    hover.value,
    (next) => (model.value = next),
    (s) => (page.value = s),
    (s) => (cursor.value = s),
    (s) => (hover.value = s)
  )
)
</script>
<template>
  <div
    class="ui-range-calendar"
    data-slot="range-calendar"
    :data-single="!!singleMonth"
    role="group"
    aria-label="Date range"
  >
    <header>
      <button
        type="button"
        aria-label="Previous month"
        :disabled="cal.prev"
        @click="cal.navigate(-1)"
      >
        <ChevronLeftIcon />
      </button>
      <div aria-live="polite">
        <span v-for="(m, i) in cal.months" :key="m.label">
          {{ i ? " - " : "" }}{{ m.label }}
        </span>
      </div>
      <button
        type="button"
        aria-label="Next month"
        :disabled="cal.next"
        @click="cal.navigate(1)"
      >
        <ChevronRightIcon />
      </button>
    </header>
    <div data-months @pointerleave="hover = ''">
      <table
        v-for="m in cal.months"
        :key="m.label"
        :aria-label="m.label"
        role="grid"
        aria-multiselectable="true"
      >
        <thead>
          <tr>
            <th v-for="(d, i) in cal.days" :key="i" scope="col">{{ d }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="week in m.weeks" :key="week[0].day">
            <td
              v-for="cell in week"
              :key="cell.day"
              :data-in="cell.selected"
              :aria-selected="cal.pending ? cell.edge : cell.selected"
            >
              <button
                type="button"
                :data-day="cell.day"
                :data-edge="cell.edge"
                :aria-label="cell.label"
                :aria-current="cell.today && !cell.outside ? 'date' : undefined"
                :disabled="cell.disabled"
                :tabindex="cell.tab"
                @click="cal.choose(cell.day)"
                @pointerenter="
                  !cell.disabled && cal.pending && (hover = cell.day)
                "
                @keydown="cal.key($event, cell.day)"
              >
                {{ cell.number }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <template v-if="name">
      <input type="hidden" :name="name + '-start'" :value="model.start" />
      <input type="hidden" :name="name + '-end'" :value="model.end" />
    </template>
  </div>
</template>
<style src="../styles/range-calendar.css"></style>
