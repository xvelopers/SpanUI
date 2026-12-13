<template>
  <p class="ui-field-description" data-slot="field-description"><slot /></p>
</template>
<style>
.ui-field-description {
  margin: 0;
  color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
  font-size: 0.8125rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
</style>
