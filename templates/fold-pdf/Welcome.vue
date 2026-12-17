<script setup lang="ts">
import { ref } from "vue"
import { ChevronDown, FileText, ShieldCheck } from "@lucide/vue"
import Button from "./spanui/components/button.vue"
import Grid from "./spanui/layouts/grid.vue"
import Brand from "./Brand.vue"
import { start, tools } from "./data"

defineProps<{ recent: File[] }>()
defineEmits<{ action: [id: string]; open: [file: File] }>()
const expanded = ref(false)
</script>
<template>
  <div class="welcome">
    <h1><Brand /></h1>
    <p>Read PDFs, draft documents &amp; explore tools.</p>
    <small>Tip: Drop a PDF anywhere in the workspace to open it.</small>
    <small class="row"
      ><ShieldCheck /> Files stay on this device. Nothing is uploaded.</small
    >
    <Grid class="columns">
      <section>
        <h2>Start</h2>
        <Button
          v-for="item in start"
          :key="item.id"
          class="link"
          variant="ghost"
          @click="$emit('action', item.id)"
        >
          <component :is="item.icon" />{{ item.name }}
        </Button>
        <h2 class="recent">Recent</h2>
        <p v-if="!recent.length" class="empty">
          No recent files yet — open a PDF to get started.
        </p>
        <Button
          v-for="(file, i) in recent"
          :key="i"
          class="link"
          variant="ghost"
          @click="$emit('open', file)"
        >
          <FileText /><span class="truncate">{{ file.name }}</span>
        </Button>
      </section>
      <section>
        <h2>Tools</h2>
        <div class="tools" id="tools">
          <Button
            v-for="item in expanded ? tools : tools.slice(0, 4)"
            :key="item.id"
            variant="outline"
            class="tool"
            @click="$emit('action', item.id)"
          >
            <component :is="item.icon" :color="item.color" />
            <span
              >{{ item.name }}<small>{{ item.hint }}</small></span
            >
          </Button>
        </div>
        <Button
          class="more"
          variant="ghost"
          size="sm"
          :aria-expanded="expanded"
          aria-controls="tools"
          @click="expanded = !expanded"
        >
          <ChevronDown />{{
            expanded
              ? "Show fewer tools"
              : "Show " + (tools.length - 4) + " more tools"
          }}
        </Button>
      </section>
    </Grid>
  </div>
</template>
<style scoped>
.welcome {
  width: min(896px, 100% - 64px);
  margin: 64px auto;
}
h1 {
  display: flex;
  margin-bottom: 4px;
}
.welcome > small {
  margin-top: 4px;
  color: #797f87;
  gap: 6px;
}
.welcome > .row {
  color: var(--soft);
}
.row svg {
  color: #009868;
  width: 14px;
}
.columns {
  margin-top: 40px;
  gap: 40px;
}
section {
  min-width: 0;
}
.columns h2 {
  font-size: 14px;
  line-height: 20px;
  font-weight: 550;
  color: var(--soft);
  margin-bottom: 8px;
}
.link {
  display: flex;
  max-width: 100%;
  justify-content: start;
  padding-inline: 6px;
  gap: 8px;
  margin-left: -7px;
  height: 30px;
  font-weight: 400;
}
.columns .recent {
  margin-top: 28px;
  margin-bottom: 12px;
}
.empty {
  color: #858a92;
}
.tools {
  margin-top: 12px;
  display: grid;
  gap: 8px;
}
.tool {
  height: auto;
  text-align: left;
  white-space: normal;
  justify-content: start;
  gap: 12px;
  padding: 11px 12px;
  --btn-icon: 20px;
  font-weight: 600;
  border-radius: 10px;
  box-shadow: var(--shadow);
}
.tool:hover {
  border-color: #bbb;
}
.tool small {
  margin-top: 2px;
  font-weight: 400;
}
.more {
  margin: 2px 0 0 -11px;
  --btn-fg: var(--soft);
}
.more[aria-expanded="true"] svg {
  transform: rotate(180deg);
}
@container (max-width: 720px) {
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }
  .welcome {
    margin-block: 48px;
  }
}
@container (max-width: 360px) {
  .welcome {
    width: calc(100% - 36px);
  }
}
</style>
