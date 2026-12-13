<script setup lang="ts">
import Calendar from "./calendar.vue"
import * as Vue from "vue"
import { setup } from "../core/date-picker"

const root = Vue.ref<InstanceType<typeof Calendar>>()
let disconnect: (() => void) | undefined
Vue.onMounted(() => (disconnect = setup(root.value!.$el)))
Vue.onUnmounted(() => disconnect?.())
</script>
<template>
  <Calendar ref="root" class="ui-date-picker" data-slot="date-picker">
    <slot />
  </Calendar>
</template>
<style src="../styles/date-picker.css"></style>
