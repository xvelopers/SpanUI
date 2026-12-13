<script setup lang="ts">
import { XIcon } from "./icons"
import { computed, ref, useId } from "vue"
import { type Options, tagControl } from "../core/tags-input"

const props = defineProps<Options>()
const model = defineModel<string[]>({ default: () => [] })
const query = ref("")
const active = ref(-1)
const id = useId()
const tags = computed(() =>
  tagControl(
    props,
    model.value,
    query.value,
    active.value,
    (q) => (query.value = q),
    (i) => (active.value = i),
    (next) => (model.value = next)
  )
)
const input = ref<HTMLInputElement>()
</script>
<template>
  <div class="ui-tags-input" data-slot="tags-input">
    <div @click.self="input?.focus()">
      <span v-for="(item, i) in model" :key="item">
        {{ item }}
        <button
          type="button"
          :disabled="disabled"
          :aria-label="'Remove ' + item"
          @click="tags.remove(i)"
        >
          <XIcon />
        </button>
        <input type="hidden" :name="name" :value="item" :disabled="disabled" />
      </span>
      <input
        ref="input"
        :aria-label="label ?? 'Add a tag'"
        :placeholder="placeholder"
        :disabled="disabled"
        autocomplete="off"
        :value="query"
        @input="tags.input(($event.target as HTMLInputElement).value)"
        @keydown="tags.key"
        @paste="tags.paste"
        @focus="active = 0"
        @blur="active = -1"
        :role="suggestions ? 'combobox' : undefined"
        :aria-expanded="suggestions ? tags.open : undefined"
        :aria-controls="tags.open ? id : undefined"
        :aria-activedescendant="tags.open ? id + active : undefined"
      />
    </div>
    <ul v-if="tags.open" :id="id" role="listbox" aria-label="Suggestions">
      <li
        v-for="(item, i) in tags.options"
        :key="item"
        role="option"
        :id="id + i"
        :aria-selected="active === i"
        @mousedown.prevent
        @click="tags.add(item)"
      >
        {{ item }}
      </li>
    </ul>
  </div>
</template>
<style src="../styles/tags-input.css"></style>
