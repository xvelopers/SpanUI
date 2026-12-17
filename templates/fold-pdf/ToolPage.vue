<script setup lang="ts">
import {
  FilePlus,
  FileText,
  ShieldCheck,
  X,
  ArrowUp,
  ArrowDown,
} from "@lucide/vue"
import Button from "./spanui/components/button.vue"
import type { Tool } from "./data"

const props = defineProps<{ tool: Tool; files: File[] }>()
const emit = defineEmits<{
  choose: []
  update: [files: File[]]
  open: [file: File]
}>()
function move(index: number, offset: number) {
  const next = props.files.slice()
  const [file] = next.splice(index, 1)
  if (offset) next.splice(index + offset, 0, file)
  emit("update", next)
}
</script>
<template>
  <section class="page">
    <h1>{{ tool.id === "organize" ? "Organize pages" : tool.name }}</h1>
    <p>{{ tool.hint }}.</p>
    <div class="drop">
      <p>
        Drop
        {{
          tool.id === "images"
            ? "images"
            : tool.id === "text"
              ? "a document"
              : "PDFs"
        }}
        here or select files from your device.
      </p>
      <Button size="lg" @click="$emit('choose')"
        ><FilePlus />{{
          tool.id === "images"
            ? "Choose images"
            : tool.id === "text"
              ? "Choose a document"
              : "Choose a PDF"
        }}</Button
      >
      <small class="row"><ShieldCheck />Files stay on your device.</small>
    </div>
    <section v-if="files.length" class="queue">
      <h2>Selected files</h2>
      <div v-for="(file, i) in files" :key="i" class="row">
        <FileText />
        <span class="truncate">{{ file.name }}</span>
        <Button
          v-if="file.name.toLowerCase().endsWith('.pdf')"
          variant="outline"
          size="sm"
          @click="$emit('open', file)"
          >Preview</Button
        >
        <Button
          v-if="files.length > 1"
          variant="ghost"
          size="icon-sm"
          aria-label="Move up"
          :disabled="i === 0"
          @click="move(i, -1)"
          ><ArrowUp
        /></Button>
        <Button
          v-if="files.length > 1"
          variant="ghost"
          size="icon-sm"
          aria-label="Move down"
          :disabled="i === files.length - 1"
          @click="move(i, 1)"
          ><ArrowDown
        /></Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Remove file"
          @click="move(i, 0)"
          ><X
        /></Button>
      </div>
      <p>
        This template demonstrates file selection and ordering. PDF processing
        requires an integration.
      </p>
    </section>
  </section>
</template>
<style scoped>
.page {
  max-width: 768px;
}
.drop {
  border: 1px dashed var(--border);
  margin-top: 22px;
  border-radius: 14px;
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 16px;
  padding: 40px 24px;
}
small svg {
  color: #009868;
  width: 14px;
}
.queue {
  margin-top: 24px;
}
.queue div {
  border-bottom: var(--line);
  padding-block: 8px;
}
.truncate {
  margin-right: auto;
}
.queue p {
  margin-top: 12px;
}
</style>
