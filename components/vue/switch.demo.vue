<script setup lang="ts">
import Switch from "./switch.vue"
import Label from "./label.vue"
import { ref } from "vue"
const enabled = ref(false)
</script>
<template>
  <Label
    style="
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      font-weight: 500;
      line-height: 18px;
    "
  >
    <Switch name="switch" v-model:checked="enabled" />
    Airplane Mode
  </Label>
</template>
