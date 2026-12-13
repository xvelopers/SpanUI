<script setup lang="ts">
import { inject, type Ref } from "vue"
const props = defineProps<{ value: string }>()
const selected = inject<Ref<string>>("spanui-menu-radio")
function choose() {
  if (selected) selected.value = props.value
}
</script>
<template>
  <button
    type="button"
    role="menuitemradio"
    tabindex="-1"
    :value="value"
    :aria-checked="selected === value"
    @click="choose"
    class="ui-dropdown-menu-radio-item"
    data-slot="dropdown-menu-radio-item"
  >
    <slot />
  </button>
</template>
<style src="../styles/dropdown-menu-radio-item.css"></style>
