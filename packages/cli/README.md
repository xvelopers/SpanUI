# <img src="https://spanui.com/spanui.svg" width="26" height="26" alt=""> SpanUI

Add editable UI components to **React, Vue, Svelte, Angular or plain HTML** projects. Each file includes its own CSS. Edit it directly without installing Tailwind or adding a SpanUI runtime dependency.

[Components](https://spanui.com/standalone/react) · [Blocks](https://spanui.com/blocks) · [Templates](https://spanui.com/templates) · [Theme editor](https://spanui.com/create) · [GitHub](https://github.com/xvelopers/SpanUI)

## Add a button

Run this from your project root with **Node.js 22.12+** and npm.

```bash
npx spanui@latest add button
```

SpanUI detects React, Vue, Svelte (`svelte`) and Angular (`@angular/core`) from `package.json`. If none is present, it checks for `index.html`. In an empty folder or a project with multiple frameworks, add a flag to choose the target.

| Target | Default output |
| --- | --- |
| [React 19](https://spanui.com/docs/components/react/button) · `-f react` | `src/components/ui/button.tsx` |
| [Vue 3.5+](https://spanui.com/docs/components/vue/button) · `-f vue` | `src/components/ui/button.vue` |
| [Svelte 5.20+](https://spanui.com/docs/components/svelte/button) · `-f svelte` | `src/components/ui/button.svelte` |
| [Angular 20+](https://spanui.com/docs/components/angular/button) · `-f angular` | `src/components/ui/button.ts` |
| [Plain HTML](https://spanui.com/docs/components/html/button) · `-f html` | `ui/button.html` |

### React

In `src/App.tsx`, import `Button` by name.

```tsx
import { Button } from "./components/ui/button"

export default function App() {
  return <Button variant="outline">Save changes</Button>
}
```

### Vue

In `src/App.vue`, use the default export.

```vue
<script setup lang="ts">
import Button from "./components/ui/button.vue"
</script>

<template>
  <Button variant="outline">Save changes</Button>
</template>
```

<details>
<summary><strong>Svelte 5</strong> · <code>src/components/ui/button.svelte</code></summary>

In `src/App.svelte` use the generated component.

```svelte
<script lang="ts">
  import Button from "./components/ui/button.svelte"
</script>

<Button variant="outline">Save</Button>
```

[Button examples](https://spanui.com/docs/components/svelte/button) · [Browse Svelte 5 components](https://spanui.com/standalone/svelte)

</details>

<details>
<summary><strong>Angular 20+</strong> · <code>src/components/ui/button.ts</code></summary>

In `src/app/app.ts` use the generated component.

```ts
import { Component } from "@angular/core"
import { Button } from "../components/ui/button"

@Component({
  selector: "app-root",
  standalone: true,
  imports: [Button],
  template: `<span-button variant="outline">Save</span-button>`,
})
export class App {}
```

[Button examples](https://spanui.com/docs/components/angular/button) · [Browse Angular 20+ components](https://spanui.com/standalone/angular)

</details>

### Plain HTML

Paste the contents of `ui/button.html` inside your page's `<body>`. Keep the included `<style>` block. For interactive components, keep the script after the markup.

Prefer to copy by hand? Open a [React](https://spanui.com/standalone/react), [Vue](https://spanui.com/standalone/vue), [Svelte](https://spanui.com/standalone/svelte), [Angular](https://spanui.com/standalone/angular) or [HTML](https://spanui.com/standalone/html) example and choose **Copy component**.

## Find and preview components

Search by what you want to build. For example, “searchable dropdown” finds `combobox`.

```bash
npx spanui@latest search "searchable dropdown"
npx spanui@latest view combobox
npx spanui@latest add combobox --dry-run
```

Use `list` to see all available IDs. Use `view combobox --source` to print the exact file. Add `-f react`, `-f vue`, `-f svelte`, `-f angular` or `-f html` to inspect a specific framework.

## Match the Create ZIP

In SpanUI Create, **Include layouts and dashboard widgets** is checked by default for React and Vue. Copy the resulting `ui/` into `src/`. To use the same structure from the CLI, start with the following commands in a project without a SpanUI config.

```bash
npx spanui@latest init --split
npx spanui@latest add button layout/grid layout/stack
npx spanui@latest add layouts
```

The last command installs every layout and dashboard widget. With split enabled, layouts and widgets live under `src/ui/layouts/` and share dependencies in `src/ui/components/`. An existing project can set `"split": true` and `"dir": "src/ui"` in spanui.json. This does not move previously installed files. Preview changes with `--dry-run`.

Both `layout/grid` and `grid` work with either folder structure.

## Choose a folder and add layouts

The optional `init` command saves the framework and folder in `spanui.json`. For example, to keep Vue components in `src/ui`, run these commands.

```bash
npx spanui@latest init -f vue --dir src/ui
npx spanui@latest add button metric-card split-layout
```

```text
src/ui/
├── button.vue
├── metric-card.vue
└── layouts/
    └── split-layout.vue
```

React and Vue layouts go in `layouts/`. Dashboard widgets such as `metric-card` and `chart-panel` sit alongside other components. Try the Split Layout examples for [React](https://spanui.com/docs/layouts/react/split-layout) or [Vue](https://spanui.com/docs/layouts/vue/split-layout).

## Update without losing local edits

SpanUI skips identical files. If any file conflicts with your edits, `add` stops before writing the batch. Use `diff` to compare your file with the latest release (requires Git). To merge changes by hand, add a fresh copy in a separate folder.

```bash
npx spanui@latest diff button
npx spanui@latest add button --dir spanui-review
```

## Work offline

Install the CLI once as a development dependency. This pins the catalog version so your team can use the same files offline.

```bash
npm install --save-dev --save-exact spanui
npx --offline spanui search "date picker"
npx --offline spanui add date-picker
```

## Connect a coding assistant

The [read-only MCP server](https://spanui.com/docs/mcp) lets your editor search components, inspect source, and read examples. Use `https://spanui.com/mcp` for Streamable HTTP, or configure a local stdio server with the installed CLI.

```json
{
  "mcpServers": {
    "spanui": {
      "command": "npx",
      "args": ["--offline", "spanui", "mcp"]
    }
  }
}
```

Run `npx spanui@latest --help` for all commands. See the [installation guide](https://spanui.com/docs/installation) or [report an issue](https://github.com/xvelopers/SpanUI/issues).

## License

[MIT](https://github.com/xvelopers/SpanUI/blob/main/LICENSE.md). Includes work adapted from [shadcn/ui](https://github.com/shadcn-ui/ui) and icons from Lucide and Tabler. License notices ship with the package.
