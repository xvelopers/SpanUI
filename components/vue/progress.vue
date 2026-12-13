<template>
  <progress class="ui-progress" data-slot="progress" max="100" />
</template>

<style>
.ui-progress {
  display: block;
  box-sizing: border-box;
  appearance: none;
  width: 100%;
  height: 0.25rem;
  border: 0;
  border-radius: 999px;
  overflow: hidden;
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-progress::-webkit-progress-bar {
  background: transparent;
}
.ui-progress::-webkit-progress-value {
  background: var(--primary, light-dark(#000, #e5e5e5));
  transition: width 0.15s;
}
.ui-progress::-moz-progress-bar {
  background: var(--primary, light-dark(#000, #e5e5e5));
}
.ui-progress:indeterminate {
  appearance: auto;
  accent-color: var(--primary, currentColor);
}
</style>
