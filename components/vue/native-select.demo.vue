<script setup lang="ts">
import NativeSelect from "./native-select.vue"
import { ref } from "vue"
const status = ref("")
</script>
<template>
  <NativeSelect aria-label="Status" v-model="status">
    <option value="">Select status</option>
    <option value="todo">Todo</option>
    <option value="in-progress">In Progress</option>
    <option value="done">Done</option>
    <option value="cancelled">Cancelled</option>
  </NativeSelect>
</template>
