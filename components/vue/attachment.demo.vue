<script setup lang="ts">
import { FileCodeIcon, LoaderCircleIcon, XIcon } from "./icons"
import { ref } from "vue"
import Attachment from "./attachment.vue"
const images = [
  {
    name: "workspace.png",
    meta: "PNG · 820 KB",
    alt: "Workspace",
    src: "./workspace.avif",
  },
  {
    name: "desk-reference.jpg",
    meta: "JPG · 1.1 MB",
    alt: "Desk",
    src: "./desk.avif",
  },
  {
    name: "office-reference.jpg",
    meta: "JPG · 940 KB",
    alt: "Office",
    src: "./office.avif",
  },
]
const showUpload = ref(true)
const showCode = ref(true)
</script>
<template>
  <div style="width: min(100%, 24rem); display: grid; gap: 12px">
    <div
      class="ui-attachment-group"
      tabindex="0"
      role="group"
      aria-label="Attached images"
    >
      <Attachment
        v-for="image in images"
        :key="image.name"
        orientation="vertical"
      >
        <img :src="image.src" :alt="image.alt" />
        <div>
          <strong :title="image.name">{{ image.name }}</strong>
          <small>{{ image.meta }}</small>
        </div>
      </Attachment>
    </div>
    <Attachment v-if="showUpload" state="uploading" style="width: 100%">
      <span data-media="">
        <LoaderCircleIcon size="2" data-spinner="" />
      </span>
      <div>
        <strong>sales-dashboard.pdf</strong>
        <small>Uploading · 64%</small>
      </div>
      <div data-actions="">
        <button
          type="button"
          aria-label="Cancel upload"
          @click="showUpload = false"
        >
          <XIcon size="2" />
        </button>
      </div>
    </Attachment>
    <Attachment v-if="showCode" state="done" style="width: 100%">
      <span data-media="">
        <FileCodeIcon />
      </span>
      <div>
        <strong>message-renderer.tsx</strong>
        <small>TypeScript · 12 KB</small>
      </div>
      <div data-actions="">
        <button
          type="button"
          aria-label="Remove message-renderer.tsx"
          @click="showCode = false"
        >
          <XIcon size="2" />
        </button>
      </div>
    </Attachment>
  </div>
</template>
