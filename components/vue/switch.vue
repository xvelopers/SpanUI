<script setup lang="ts">
withDefaults(defineProps<{ size?: "default" | "sm" }>(), { size: "default" })
const checked = defineModel<boolean>("checked", { default: false })
</script>
<template>
  <input
    class="ui-switch"
    type="checkbox"
    role="switch"
    data-slot="switch"
    :data-size="size"
    v-model="checked"
  />
</template>

<style>
.ui-switch {
  appearance: none;
  box-sizing: border-box;
  position: relative;
  display: inline-grid;
  vertical-align: middle;
  align-items: center;
  flex-shrink: 0;
  margin: 0;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 999px;
  width: 32px;
  height: 18.4px;
  background: var(--input, light-dark(#e5e5e5, #ffffff26));
  transition:
    background-color 0.15s,
    border-color 0.15s,
    box-shadow 0.15s;
}
.ui-switch:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ui-switch:checked {
  background: var(--primary, light-dark(#000, #e5e5e5));
}

.ui-switch[data-size="sm"] {
  width: 24px;
  height: 14px;
}
.ui-switch::before {
  content: "";
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background: var(--background, #fff);
  transition: transform 0.15s;
}
.ui-switch[data-size="sm"]::before {
  width: 0.75rem;
  height: 0.75rem;
}
.ui-switch:checked::before {
  transform: translateX(calc(100% - 2px));
  background: var(--primary-foreground, light-dark(#fff, #171717));
}
.ui-switch:dir(rtl):checked::before {
  transform: translateX(calc(2px - 100%));
}
@media (prefers-reduced-motion: reduce) {
  .ui-switch::before {
    transition: none;
  }
}

.ui-switch:focus-visible {
  outline: 0;
  border-color: var(--ring, light-dark(#a1a1a1, #737373));
  box-shadow: 0 0 0 3px
    color-mix(
      in oklab,
      var(--ring, light-dark(#a1a1a1, #737373)) 50%,
      transparent
    );
}
.ui-switch[aria-invalid="true"] {
  border-color: var(--destructive, light-dark(#dc2626, #ff6467));
  box-shadow: 0 0 0 3px light-dark(#dc262633, #ff646766);
}
@media (forced-colors: active) {
  .ui-switch:focus-visible {
    outline: 2px solid Highlight;
  }
}
@media (forced-colors: active) {
  .ui-switch {
    appearance: auto;
  }
  .ui-switch::before {
    display: none;
  }
}
</style>
