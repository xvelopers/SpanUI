<template>
  <div
    aria-hidden="true"
    class="ui-input-otp-separator"
    data-slot="input-otp-separator"
  >
    <slot>−</slot>
  </div>
</template>
<style>
.ui-input-otp-separator {
  display: grid;
  place-items: center;
  padding-inline: 0.5rem;
}
</style>
