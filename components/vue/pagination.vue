<template>
  <nav aria-label="Pagination" class="ui-pagination" data-slot="pagination">
    <slot />
  </nav>
</template>
<style>
.ui-pagination,
.ui-pagination ol {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex-wrap: wrap;
}
.ui-pagination ol {
  margin: 0;
  padding: 0;
  list-style: none;
}
.ui-pagination :is(a, button) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  gap: 6px;
  min-width: 2rem;
  height: 2rem;
  padding-inline: 0.625rem;
  border: 1px solid transparent;
  border-radius: var(--radius, 0.625rem);
  font: inherit;
  font-weight: 500;
  line-height: 1.25rem;
  font-size: 0.875rem;
  white-space: nowrap;
  color: inherit;
  background: transparent;
  text-decoration: none;
}
.ui-pagination :is(a, button):not(:disabled):hover {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
.ui-pagination :is(a, button):disabled {
  opacity: 0.5;
  pointer-events: none;
}
.ui-pagination [aria-current="page"] {
  border-color: var(--border, light-dark(#e5e5e5, #ffffff1a));
  background: var(--background, light-dark(#fff, #0a0a0a));
}
.ui-pagination [aria-disabled="true"] {
  pointer-events: none;
  opacity: 0.5;
}
.ui-pagination a[href^="#"]:target {
  background: var(--muted, light-dark(#f5f5f5, #262626));
}
</style>
