<template>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
    class="ui-dropdown-menu-item"
    data-slot="dropdown-menu-item"
  >
    <slot />
  </button>
</template>
<style>
.ui-dropdown-menu-item {
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
