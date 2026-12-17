<script setup lang="ts">
import Dialog from "./spanui/components/dialog.vue"
import Button from "./spanui/components/button.vue"
defineProps<{ title: string; recent: File[] }>()
defineEmits<{
  action: [id: string]
  close: []
  open: [file: File]
}>()
</script>
<template>
  <Dialog :open="true" :title="title" @close="$emit('close')">
    <template v-if="title === 'Recent files'">
      <p v-if="!recent.length">Open a PDF to see it here.</p>
      <Button
        v-for="(file, i) in recent"
        :key="i"
        variant="outline"
        @click="$emit('open', file)"
        ><span class="truncate">{{ file.name }}</span></Button
      >
      <Button @click="$emit('action', 'open')">Open a PDF</Button>
    </template>
    <p v-else-if="title === 'Support FoldPDF'">
      This is a demo support link. Add your own donation URL in
      WorkspaceDialog.vue to accept contributions.
    </p>
    <p v-else-if="title === 'Unsupported file'">
      Choose a file in the format requested on this screen.
    </p>
    <template v-else>
      <p>
        Drop a local PDF to read it, or create a document and use your browser’s
        print dialog to save it as a PDF.
      </p>
      <p>
        Press Ctrl or ⌘ and K for quick actions. This UI template includes tool
        selection and file queues. It does not convert or modify existing PDFs.
      </p>
      <Button @click="$emit('action', 'commands')">Browse commands</Button>
    </template>
  </Dialog>
</template>
