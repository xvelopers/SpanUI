<script setup lang="ts">
import { GitBranchIcon, LoaderCircleIcon, SearchIcon } from "./icons"
import Marker from "./marker.vue"
</script>
<template>
  <div
    style="
      width: 100%;
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 12px;
      font-size: 14px;
      line-height: 20px;
    "
  >
    <div
      style="
        width: min(100%, 384px);
        display: grid;
        gap: 32px;
        padding-block: 48px;
      "
    >
      <Marker>
        <GitBranchIcon />
        Switched to a new branch
      </Marker>
      <Marker>
        <span class="thinking-icon">
          <LoaderCircleIcon />
        </span>
        Thinking...
      </Marker>
      <Marker variant="separator">Conversation compacted</Marker>
      <Marker>
        <SearchIcon />
        Explored 4 files
      </Marker>
    </div>
  </div>
</template>

<style>
.thinking-icon {
  display: flex;
}
@media (prefers-reduced-motion: no-preference) {
  .thinking-icon {
    animation: thinking-turn 1s linear infinite;
  }
  @keyframes thinking-turn {
    to {
      transform: rotate(360deg);
    }
  }
}
</style>
