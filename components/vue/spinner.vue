<script setup lang="ts">
import { LoaderCircleIcon } from "./icons"
</script>
<template>
  <LoaderCircleIcon
    class="ui-spinner"
    data-slot="spinner"
    role="status"
    aria-label="Loading"
    :aria-hidden="false"
  />
</template>

<style src="../styles/spinner.css"></style>
