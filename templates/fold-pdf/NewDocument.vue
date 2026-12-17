<script setup lang="ts">
import { ref } from "vue"
import { FilePlus, FileText, FormInput } from "@lucide/vue"
import Button from "./spanui/components/button.vue"
import Input from "./spanui/components/input.vue"
import NativeSelect from "./spanui/components/native-select.vue"
import SegmentedControl from "./spanui/components/segmented-control.vue"
import Card from "./spanui/components/card.vue"
import Grid from "./spanui/layouts/grid.vue"
import type { Draft } from "./data"

const emit = defineEmits<{ create: [draft: Draft] }>()
const size = ref("Letter")
const direction = ref("Portrait")
const count = ref(1)
const groups = [
  {
    name: "Fillable forms",
    hint: "Edit the prompts to complete a form.",
    icon: FormInput,
    items: [
      [
        "Invoice",
        "Bill a client for goods or services.",
        "Client:\nInvoice number:\nDue date:\n\nDescription         Quantity         Price\n\nTotal:",
      ],
      [
        "Job Application",
        "Collect contact details and experience.",
        "Name:\nEmail:\nPosition:\nAvailability:\n\nWork experience:",
      ],
      [
        "Feedback Survey",
        "Ask for a rating and comments.",
        "Name:\nDate:\n\nRating (1–5):\n\nWhat could we improve?",
      ],
    ],
  },
  {
    name: "Documents",
    hint: "Layouts for everyday writing.",
    icon: FileText,
    items: [
      [
        "Business Letter",
        "Address, greeting and signature.",
        "Your address\nDate\n\nDear recipient,\n\n\nKind regards,\nYour name",
      ],
      [
        "Meeting Notes",
        "Capture decisions and next steps.",
        "Date:\nAttendees:\n\nAgenda\n\nDecisions\n\nNext steps",
      ],
      [
        "Weekly Timesheet",
        "Track hours for the week.",
        "Name:\nWeek of:\n\nMonday:\nTuesday:\nWednesday:\nThursday:\nFriday:\n\nTotal hours:",
      ],
    ],
  },
]
function create(name = "Untitled", text = "") {
  const ratio = size.value === "Letter" ? 8.5 / 11 : 210 / 297
  emit("create", {
    name,
    width:
      size.value === "Letter"
        ? direction.value === "Portrait"
          ? 612
          : 792
        : direction.value === "Portrait"
          ? 595
          : 842,
    ratio: direction.value === "Portrait" ? ratio : 1 / ratio,
    pages: text
      ? [name + "\n\n" + text]
      : Array.from({ length: count.value }, () => ""),
  })
}
</script>
<template>
  <div class="page">
    <h1>New document</h1>
    <p>Choose the size of your blank pages or start with an editable layout.</p>
    <Card class="blank">
      <div class="row">
        <span class="tile"><FilePlus /></span>
        <div>
          <strong>Blank PDF</strong><small>Start with an empty document.</small>
        </div>
      </div>
      <form @submit.prevent="create()">
        <label
          >Page size<NativeSelect v-model="size"
            ><option value="Letter">Letter (8.5 × 11″)</option>
            <option value="A4">A4 (210 × 297 mm)</option></NativeSelect
          ></label
        >
        <div>
          Orientation<SegmentedControl aria-label="Orientation">
            <label v-for="value in ['Portrait', 'Landscape']" :key="value"
              ><input
                v-model="direction"
                type="radio"
                name="orientation"
                :value="value"
              />{{ value }}</label
            >
          </SegmentedControl>
        </div>
        <label
          >Pages<Input type="number" v-model="count" required min="1" max="50"
        /></label>
        <Button type="submit" size="lg"><FilePlus />Create blank</Button>
      </form>
    </Card>
    <section v-for="group in groups" :key="group.name">
      <h2 class="row">
        {{ group.name }}<small>{{ group.hint }}</small>
      </h2>
      <Grid :columns="3" class="layouts">
        <Button
          v-for="[name, hint, text] in group.items"
          :key="name"
          variant="outline"
          @click="create(name, text)"
        >
          <span class="tile"><component :is="group.icon" /></span>
          <strong>{{ name }}</strong
          ><small>{{ hint }}</small>
        </Button>
      </Grid>
    </section>
  </div>
</template>
<style scoped>
.blank {
  margin: 20px 1px 0;
  border-radius: 14px;
}
.tile {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  background: #e9e9e9;
  border-radius: 10px;
}
form {
  display: flex;
  align-items: end;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 12px;
  font-weight: 500;
  color: var(--soft);
}
form > :is(label, div) {
  display: grid;
  gap: 4px;
}
form .ui-input {
  width: 96px;
  height: 36px;
}
form .ui-native-select {
  height: 36px;
  width: 176px;
  max-width: 100%;
}
form .ui-segmented-control {
  --segment-padding: 12px;
  font-size: 12px;
}
section h2 {
  margin: 26px 0 10px;
  font-size: 14px;
  flex-wrap: wrap;
}
small {
  font-weight: 400;
}
.layouts {
  gap: 12px;
}
.layouts button {
  height: auto;
  flex-direction: column;
  align-items: start;
  justify-content: start;
  gap: 8px;
  padding: 16px;
  white-space: normal;
  text-align: left;
  border-radius: 14px;
}
.layouts button:hover {
  border-color: #999;
}
@container (max-width:680px) {
  .layouts {
    grid-template-columns: 1fr;
  }
}
</style>
