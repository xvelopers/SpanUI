export const snippets = {
  "fallback.css": `.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 1rem;
}

@supports (display: grid-lanes) {
  .gallery { display: grid-lanes; }
}`,
  "gallery.css": `.photos {
  display: grid;
  display: grid-lanes;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
  align-items: start;
  gap: 12px;
}`,
  "spacing.css": `@function --space(--steps <number>) returns <length> {
  result: calc(var(--unit) * var(--steps));
}

.checkout { --unit: 8px; }
.summary { --unit: 6px; }
.panel { padding: --space(3); }`,
  "tooltip.css": `#help { anchor-name: --shipping; }

#tip {
  position: fixed;
  position-anchor: --shipping;
  position-area: top center;
  position-try-fallbacks: flip-block;
}`,
  "motion.css": `@media (prefers-reduced-motion: no-preference) {
  .card { transition: background-color 160ms ease; }
}`,
  "dashboard.css": `.report { container-type: inline-size; }
.metrics { display: grid; gap: .5rem; }

@container (min-width: 28rem) {
  .metrics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}`,
  "toggle.css":
    'button[aria-pressed="true"] { background: #5334d5; color: white; }',
  "disclosure.html": `<details>
  <summary>Who can see this project?</summary>
  Only people invited to the workspace.
</details>`,
  "terminal.sh": "npm install\nnpm run dev",
  "Pin.tsx": `import { useState } from "react"

export function Pin() {
  const [pinned, setPinned] = useState(false)
  return (
    <button type="button" aria-pressed={pinned}
      onClick={() => setPinned(value => !value)}>
      Pin project
    </button>
  )
}`,
  "Pin.vue": `<script setup>
import { ref } from "vue"
const pinned = ref(false)
</script>

<template>
  <button type="button" :aria-pressed="pinned"
    @click="pinned = !pinned">
    Pin project
  </button>
</template>`,
  "Pin.svelte": `<script>
  let pinned = $state(false)
</script>

<button type="button" aria-pressed={pinned}
  onclick={() => pinned = !pinned}>
  Pin project
</button>`,
  "pin.ts": `import { Component, signal } from "@angular/core"

@Component({
  selector: "app-pin",
  standalone: true,
  template: \`<button type="button"
    [attr.aria-pressed]="pinned()" (click)="toggle()">
    Pin project
  </button>\`
})
export class Pin {
  pinned = signal(false)
  toggle() { this.pinned.update(value => !value) }
}`,
  "OrderDetails.tsx": `import { Dialog } from "./dialog"

export default function OrderDetails() {
  return (
    <Dialog trigger="View order" title="Order #2048">
      <p>Delivery is scheduled for Friday.</p>
    </Dialog>
  )
}`,
  "dialog.css": `.ui-dialog-panel {
  --radius: 1rem;
  --background: light-dark(#f8fafc, #0f172a);
  --foreground: light-dark(#0f172a, #f8fafc);
}`,
  "App.vue": `<script setup lang="ts">
import { ref } from "vue"
import Switch from "./switch.vue"

const reminders = ref(false)
</script>

<template>
  <label class="reminders">
    <Switch v-model:checked="reminders" />
    Email reminders
  </label>
  <p>{{ reminders ? "Enabled" : "Disabled" }}</p>
</template>

<style scoped>
.reminders {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  --primary: #047857;
}
</style>`,
} as const
