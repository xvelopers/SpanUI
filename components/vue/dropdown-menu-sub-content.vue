<template>
  <div
    role="menu"
    popover="auto"
    class="ui-dropdown-menu-sub-content ui-dropdown-menu-panel"
    data-slot="dropdown-menu-sub-content"
  >
    <slot />
  </div>
</template>
<style>
.ui-dropdown-menu-sub-content {
  min-width: 0;
}
</style>
