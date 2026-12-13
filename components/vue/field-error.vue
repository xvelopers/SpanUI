<template>
  <p
    role="alert"
    aria-atomic="true"
    class="ui-field-error"
    data-slot="field-error"
  >
    <slot />
  </p>
</template>
<style>
.ui-field-error {
  margin: 0;
  color: var(--destructive, light-dark(#b91c1c, #ff8080));
  font: inherit;
  font-size: 0.8125rem;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.ui-field-error:empty {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
