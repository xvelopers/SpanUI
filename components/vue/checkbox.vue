<script setup lang="ts">
defineProps<{ indeterminate?: boolean }>()
const checked = defineModel<boolean>("checked", { default: false })
</script>
<template>
  <input
    class="ui-checkbox"
    type="checkbox"
    data-slot="checkbox"
    :indeterminate.prop="indeterminate"
    v-model="checked"
  />
</template>

<style src="../styles/checkbox.css"></style>
