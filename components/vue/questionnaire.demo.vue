<script setup lang="ts">
import Questionnaire from "./questionnaire.vue"
import Button from "./button.vue"
import Input from "./input.vue"
import Kbd from "./kbd.vue"
import Label from "./label.vue"
import Textarea from "./textarea.vue"

import { ref, onMounted, onUnmounted } from "vue"
function mount(root: HTMLDivElement) {
  const controller = new AbortController()
  const { signal } = controller
  root.addEventListener(
    "keydown",
    (event) => {
      if (
        event.target instanceof HTMLTextAreaElement ||
        (event.target instanceof HTMLInputElement &&
          event.target.type === "text") ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      )
        return
      const i = "abc".indexOf(event.key.toLowerCase())
      if (i >= 0)
        root
          .querySelectorAll<HTMLInputElement>(
            "fieldset:not([hidden]) input[type=radio]"
          )
          [i]?.click()
    },
    { signal }
  )
  return () => controller.abort()
}
const host = ref<HTMLDivElement>()
let dispose: (() => void) | undefined
onMounted(() => {
  dispose = mount(host.value!)
})
onUnmounted(() => dispose?.())
</script>
<template>
  <div
    style="
      width: 100%;
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 12px;
      font-size: 14px;
      line-height: 20px;
    "
    ref="host"
  >
    <Questionnaire class="questions-demo">
      <output />
      <fieldset>
        <legend>What should the agent build next?</legend>
        <p>Choose a direction or describe another task.</p>
        <Label>
          <input type="radio" name="choice0" value="Tool call timeline" />
          <span>
            Tool call timeline
            <small>Show what the agent ran and what came back.</small>
          </span>
          <Kbd>A</Kbd>
        </Label>
        <Label>
          <input type="radio" name="choice0" value="Approval checkpoints" />
          <span>
            Approval checkpoints
            <small>Ask before sensitive or destructive actions.</small>
          </span>
          <Kbd>B</Kbd>
        </Label>
        <Label>
          <input type="radio" name="choice0" value="Sub-agent handoffs" />
          <span>
            Sub-agent handoffs
            <small>Make delegated work and results easier to follow.</small>
          </span>
          <Kbd>C</Kbd>
        </Label>
        <Input
          type="text"
          name="other0"
          aria-label="Other answer"
          placeholder="Describe another feature..."
        />
      </fieldset>
      <fieldset hidden>
        <legend>Where should it appear?</legend>
        <p>Choose a location.</p>
        <Label>
          <input type="radio" name="choice1" value="In the conversation" />
          <span>
            In the conversation
            <small>Keep updates next to the relevant message.</small>
          </span>
          <Kbd>A</Kbd>
        </Label>
        <Label>
          <input type="radio" name="choice1" value="In a sidebar" />
          <span>
            In a sidebar
            <small>Keep the thread compact.</small>
          </span>
          <Kbd>B</Kbd>
        </Label>
        <Input
          type="text"
          name="other1"
          aria-label="Other answer"
          placeholder="Describe another feature..."
        />
      </fieldset>
      <fieldset hidden>
        <legend>Anything else?</legend>
        <Textarea name="notes" aria-label="Notes" />
      </fieldset>
      <footer>
        <Button variant="outline" type="button" data-prev="">Back</Button>
        <Button type="submit" data-next="">Next</Button>
      </footer>
    </Questionnaire>
  </div>
</template>

<style>
.questions-demo.ui-questionnaire {
  border: none;
  background: none;
  padding: 0;
  gap: 16px;
  grid-template-columns: minmax(0, 1fr);
}
.questions-demo output {
  font-size: 12px;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  line-height: 16px;
}
.questions-demo output:has(~ fieldset:not([hidden]))::before {
  content: "Question ";
}
.questions-demo legend {
  font-size: 16px;
  line-height: 22px;
  margin: 0;
}
.questions-demo p {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  margin: 0 0 16px;
}
.questions-demo label {
  line-height: 20px;
  gap: 10px;
  font-weight: 500;
  align-items: start;
  padding: 10px 12px;
  margin: 8px 0;
}
.questions-demo input[type="radio"] {
  appearance: none;
  flex: none;
  margin: 2px 0 0;
  width: 16px;
  height: 16px;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: 50%;
}
.questions-demo input:checked {
  background: radial-gradient(circle, white 3px, black 4px);
}
.questions-demo small {
  display: block;
  font-weight: 400;
  font-size: 14px;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
}
.questions-demo kbd {
  font:
    10px/18px Geist,
    system-ui;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  text-align: center;
  min-width: 18px;
  border: 1px solid var(--border, light-dark(#e5e5e5, #ffffff1a));
  border-radius: 7px;
  margin-inline-start: auto;
}

.questions-demo [data-prev]:disabled {
  display: none;
}
</style>
