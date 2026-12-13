<script setup lang="ts">
import Kbd from "./kbd.vue"
</script>
<template>
  <div style="display: grid; justify-items: center; gap: 16px">
    <div style="display: flex; gap: 4px">
      <Kbd>⌘</Kbd>
      <Kbd>⇧</Kbd>
      <Kbd>⌥</Kbd>
      <Kbd>⌃</Kbd>
    </div>
    <div style="display: flex; align-items: center; gap: 4px">
      <Kbd>Ctrl</Kbd>
      <span>+</span>
      <Kbd>B</Kbd>
    </div>
  </div>
</template>
