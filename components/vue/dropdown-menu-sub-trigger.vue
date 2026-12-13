<template>
  <button
    role="menuitem"
    type="button"
    tabindex="-1"
    aria-haspopup="menu"
    aria-expanded="false"
    class="ui-dropdown-menu-sub-trigger"
    data-slot="dropdown-menu-sub-trigger"
  >
    <slot />
  </button>
</template>
<style src="../styles/dropdown-menu-sub-trigger.css"></style>
