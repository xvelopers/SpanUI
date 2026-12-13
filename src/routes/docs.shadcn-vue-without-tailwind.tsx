import { createFileRoute } from "@tanstack/react-router"
import { comparisons } from "@spanui/navigation"
import { ComparisonGuide, Demo, loadDemo } from "@/components/comparison-guide"
import { Sample } from "@/components/spanui-guides"
import Link from "@/components/site-link"
import { pageHead } from "@/lib/head"

const title = "A shadcn-vue alternative without Tailwind CSS"

export const Route = createFileRoute("/docs/shadcn-vue-without-tailwind")({
  head: () =>
    pageHead(
      comparisons.vue.href,
      title,
      "Copy a Vue 3.5 switch with its own CSS, bind it with v-model:checked and customize its color without installing Tailwind or an extra UI package."
    ),
  loader: () => loadDemo("vue", "switch", "description"),
  component: VueGuide,
})

function VueGuide() {
  const demo = Route.useLoaderData()
  return (
    <ComparisonGuide page="vue" title={title}>
      <p>
        The{" "}
        <a href="https://shadcn-vue.com/docs/installation/manual">
          shadcn-vue installation guide
        </a>{" "}
        includes Tailwind and shared styling utilities. If your Vue app already
        has a stylesheet, you can copy a SpanUI single-file component instead.
        Its template, TypeScript and CSS live together in one <code>.vue</code>{" "}
        file.
      </p>
      <h2>Try a Vue switch</h2>
      <p>
        Toggle Airplane Mode by clicking the label or pressing Space while the
        switch has focus. Under the styled control is a native checkbox. The
        preview changes only the checkbox in the example.
      </p>
      <Demo demo={demo} />
      <h2>Connect a switch to your app</h2>
      <p>
        Choose <strong>Copy component</strong> on the{" "}
        <Link href="/docs/components/vue/switch">Vue Switch page</Link>. Save it
        as <code>switch.vue</code> beside <code>App.vue</code> in a Vue 3.5+
        project with TypeScript enabled. Use this in <code>App.vue</code> to
        bind the named <code>checked</code> model.
      </p>
      <Sample
        code={`<script setup lang="ts">
import { ref } from "vue"
import Switch from "./switch.vue"

const reminders = ref(false)
</script>

<template>
  <label class="reminders">
    <Switch v-model:checked="reminders" />
    Email reminders
  </label>
  <p>{{ reminders ? "Enabled" : "Disabled" }}</p>
</template>

<style scoped>
.reminders {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  --primary: #047857;
}
</style>`}
      />
      <h2>Keep your existing theme</h2>
      <p>
        The switch inherits <code>--primary</code> from its label when checked.
        Move the variable to a parent container to share the color across a
        settings panel, or leave it on the label to style just this switch.
      </p>
      <p>
        If you already use shadcn-vue, check each component’s model names and
        emitted events before replacing it. Start with one setting, verify that
        the displayed value follows the switch, then try the{" "}
        <Link href="/docs/forms/vue/native">native Vue form example</Link> or{" "}
        <Link href="/standalone/vue">browse all Vue components</Link>.
      </p>
    </ComparisonGuide>
  )
}
