<script setup lang="ts">
import Toast from "./toast.vue"
import Button from "./button.vue"
</script>
<template>
  <Toast>
    <Button variant="outline" type="button" data-trigger="">Show Toast</Button>
    <div popover="manual" role="status">
      <div>
        <strong>Event created</strong>
        <p>Sunday, December 3 at 9:00 AM</p>
      </div>
      <Button variant="outline" type="button" data-dismiss="">Undo</Button>
    </div>
  </Toast>
</template>
