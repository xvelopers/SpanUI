<template>
  <div role="group" class="ui-field-group" data-slot="field-group">
    <slot />
  </div>
</template>
<style>
.ui-field-group {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.15rem;
  min-width: 0;
}
.ui-field-group[hidden] {
  display: none;
}
</style>
