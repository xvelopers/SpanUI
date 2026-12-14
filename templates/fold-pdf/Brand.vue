<script setup lang="ts">
defineProps<{ compact?: boolean }>()
</script>
<template>
  <span class="brand" :class="{ compact }">
    <span class="mark">
      <svg viewBox="0 0 64 72" fill="none" aria-hidden="true">
        <path
          d="M6 22 24 4h26a8 8 0 0 1 8 8v7a4 4 0 0 1-4 4H31a6 6 0 0 0-6 6v3h19a4 4 0 0 1 4 4v7a6 6 0 0 1-6 6H25v11a8 8 0 0 1-8 8h-5a6 6 0 0 1-6-6Z"
          stroke="currentColor"
          stroke-width="4.5"
          stroke-linejoin="round"
        />
        <path d="M4 23 25 2v14a7 7 0 0 1-7 7Z" fill="#ff594f" />
      </svg>
    </span>
    <span>Fold<span class="accent">PDF</span></span>
  </span>
</template>
<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--primary);
}
.mark {
  display: grid;
  place-items: center;
  width: 96px;
  height: 96px;
  background: var(--chrome);
  border: var(--line);
  border-radius: 30%;
  box-shadow: var(--shadow);
}
.mark svg {
  width: 67%;
  height: 76%;
}
.accent {
  color: #ff594f;
}
.compact {
  font-size: 15px;
  gap: 18px;
}
.compact .mark {
  width: 28px;
  height: 28px;
  border-radius: 50%;
}
@container (max-width: 640px) {
  .brand {
    font-size: 21px;
  }
  .mark {
    width: 80px;
    height: 80px;
  }
}
</style>
