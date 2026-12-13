<script setup lang="ts">
import { type Options, check, navigate } from "../core/stepper"

defineProps<Options>()
const current = defineModel<number>({ default: 1 })
</script>
<template>
  <nav
    class="ui-stepper"
    aria-label="Progress"
    data-slot="stepper"
    :data-vertical="!!vertical"
  >
    <ol @keydown="navigate($event, $event.currentTarget as HTMLOListElement)">
      <li v-for="(step, i) in steps" :key="i" :data-done="i + 1 < current">
        <button
          type="button"
          :aria-current="i + 1 === current ? 'step' : undefined"
          :disabled="step.disabled || (linear && i + 1 > current + 1)"
          @click="current = i + 1"
        >
          <b aria-hidden="true">
            <svg
              v-if="i + 1 < current || step.icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path :d="i + 1 < current ? check : step.icon" />
            </svg>
            <template v-else>{{ i + 1 }}</template>
          </b>
          <span>
            <strong>{{ step.title }}</strong>
            <small v-if="step.description">{{ step.description }}</small>
          </span>
        </button>
      </li>
    </ol>
  </nav>
</template>
<style src="../styles/stepper.css"></style>
