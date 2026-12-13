<script setup lang="ts">
withDefaults(defineProps<{ size?: "default" | "sm" }>(), { size: "default" })
const checked = defineModel<boolean>("checked", { default: false })
</script>
<template>
  <input
    class="ui-switch"
    type="checkbox"
    role="switch"
    data-slot="switch"
    :data-size="size"
    v-model="checked"
  />
</template>

<style src="../styles/switch.css"></style>
