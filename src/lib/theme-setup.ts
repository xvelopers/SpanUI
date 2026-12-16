import { frameworks, type Framework } from "../../components/frameworks.ts"

// Keep the docs, Get Code and the downloaded README in sync.
const importCSS = 'import "./theme.css"'
export const themeSetup = {
  react: { entry: "src/main.tsx", code: importCSS },
  vue: { entry: "src/main.ts", code: importCSS },
  svelte: { entry: "src/main.ts", code: importCSS },
  angular: { entry: "src/styles.css", code: '@import "./theme.css";' },
  html: {
    entry: "index.html",
    code: '<link rel="stylesheet" href="./theme.css">',
  },
} satisfies Record<Framework, { entry: string; code: string }>

type AppFramework = Exclude<Framework, "html">

export function appFile(framework: AppFramework) {
  return framework === "angular"
    ? "src/app/app.ts"
    : "src/App." + frameworks[framework].extension
}

// CLI installations use components/ui. Create archives use components.
export function buttonExample(
  framework: AppFramework,
  directory: "components/ui" | "components"
) {
  const examples = {
    svelte: `<script lang="ts">
  import Button from "./${directory}/button.svelte"
</script>

<Button variant="outline">Save</Button>`,
    angular: `import { Component } from "@angular/core"
import { Button } from "../${directory}/button"

@Component({
  selector: "app-root",
  standalone: true,
  imports: [Button],
  template: \`<span-button variant="outline">Save</span-button>\`,
})
export class App {}`,
    react: `import { Button } from "./${directory}/button"

export default function App() {
  return <Button>Save</Button>
}`,
    vue: `<script setup lang="ts">
import Button from "./${directory}/button.vue"
</script>

<template>
  <Button>Save</Button>
</template>`,
  }
  return examples[framework]
}
