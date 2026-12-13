<script setup lang="ts">
import Sonner, { toast } from "./sonner.vue"
import Button from "./button.vue"
function notify() {
  toast("Event has been created", {
    description: "Sunday, December 03, 2023 at 9:00 AM",
    action: { label: "Undo", onClick: () => console.log("Undo") },
  })
}
</script>
<template>
  <div
    style="
      width: 100%;
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 12px;
      font-size: 14px;
      line-height: 20px;
    "
  >
    <Sonner>
      <Button variant="outline" data-trigger="" type="button" @click="notify">
        Show Toast
      </Button>
    </Sonner>
  </div>
</template>
