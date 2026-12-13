<script setup lang="ts">
import { FolderCodeIcon } from "./icons"
import Empty from "./empty.vue"
import Button from "./button.vue"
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
    <Empty>
      <header>
        <FolderCodeIcon />
        <h3>No Projects Yet</h3>
        <p>
          You haven't created any projects yet.
          <br />
          Get started by creating your first project.
        </p>
      </header>
      <div
        style="
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
        "
      >
        <Button>Create Project</Button>
        <Button variant="outline">Import Project</Button>
      </div>
      <a
        href="#learn-more"
        style="
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
          color: var(--muted-foreground, light-dark(#737373, #a1a1a1));
          padding: 4px;
        "
      >
        Learn More  ↗
      </a>
    </Empty>
  </div>
</template>
