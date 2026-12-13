<script setup lang="ts">
withDefaults(defineProps<{ align?: "start" | "end" }>(), { align: "start" })
</script>
<template>
  <article :data-align="align" class="ui-message" data-slot="message">
    <slot />
  </article>
</template>
<style>
.ui-message {
  display: flex;
  gap: 8px;
  width: 100%;
  min-width: 0;
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.ui-message[data-align="end"] {
  flex-direction: row-reverse;
  text-align: end;
}
.ui-message > :is(img, span) {
  flex: none;
  display: grid;
  place-items: center;
  object-fit: cover;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: var(--muted, light-dark(#f5f5f5, #262626));
  font-size: 0.75rem;
}
.ui-message > div {
  display: grid;
  gap: 8px;
  overflow-wrap: anywhere;
}
.ui-message :is(header, footer) {
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.75rem;
  line-height: 1rem;
  font-weight: 500;
}
.ui-message p {
  margin: 0;
}
</style>
