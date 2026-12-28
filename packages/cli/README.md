# <img src="https://spanui.com/spanui.svg" width="26" height="26" alt=""> SpanUI

Add editable UI components to **React, Vue, Svelte, Angular or plain HTML** projects. Each file includes its own CSS. Edit it directly without installing Tailwind or adding a SpanUI runtime dependency.

[Components](https://spanui.com/standalone/react) · [Blocks](https://spanui.com/blocks) · [Templates](https://spanui.com/templates) · [Theme editor](https://spanui.com/create) · [GitHub](https://github.com/xvelopers/SpanUI)

## App setup

Run `npx spanui@latest init` in a new app for a local `theme.css`, Geist fonts and one stylesheet import. This applies a page-wide font, zero body margin, border-box sizing and system colors. Use `--dry-run` to inspect the plan. For components only, skip initialization or use `init --no-theme` to save just the settings.

Use `npx spanui@latest add theme` for Default or `npx spanui@latest add theme/breeze` for a named style. Run `npx spanui@latest list themes` for preset names. Switching presets replaces an unmodified bundled theme. Edited files cause a conflict before anything is written. Keep the local font files and their licenses together with the stylesheet.

The CLI recognizes common React, Vue and Svelte entry modules, Next.js layouts and custom App files, SvelteKit root layouts, Angular global stylesheets and HTML pages. In SvelteKit it creates a missing root layout when the routes directory exists. If it cannot safely choose an entry, it prints the import to add. Import the theme once per app.

## Add a button

Run this from your project root with **Node.js 22.12+** and npm.

```bash
npx spanui@latest add button
```

To install every component for your framework without layouts, run this command.

```bash
npx spanui@latest add components
```

Add `--dry-run` to preview the files. Running `npx spanui@latest` alone shows help and leaves your project unchanged.

SpanUI detects React, Vue, Svelte (`svelte`) and Angular (`@angular/core`) from `package.json`. If none is present, it checks for `index.html`. In an empty folder or a project with multiple frameworks, add a flag to choose the target.

| Target | Default output |
| --- | --- |
| [React 19](https://spanui.com/docs/components/react/button) · `-f react` | `src/spanui/components/button.tsx` |
| [Vue 3.5+](https://spanui.com/docs/components/vue/button) · `-f vue` | `src/spanui/components/button.vue` |
| [Svelte 5.20+](https://spanui.com/docs/components/svelte/button) · `-f svelte` | `src/spanui/components/button.svelte` |
| [Angular 20+](https://spanui.com/docs/components/angular/button) · `-f angular` | `src/spanui/components/button.ts` |
| [Plain HTML](https://spanui.com/docs/components/html/button) · `-f html` | `spanui/components/button.html` |

### React

In `src/App.tsx`, import `Button` by name.

```tsx
import { Button } from "./spanui/components/button"

export default function App() {
  return <Button variant="outline">Save changes</Button>
}
```

### Vue

Running `npx spanui@latest add dropdown-menu` also installs `button.vue`. The dropdown imports it from `./button.vue`, so edits to the shared button apply to the dropdown.

In `src/App.vue`, use the default export.

```vue
<script setup lang="ts">
import Button from "./spanui/components/button.vue"
</script>

<template>
  <Button variant="outline">Save changes</Button>
</template>
```

<details>
<summary><strong>Svelte 5</strong> · <code>src/spanui/components/button.svelte</code></summary>

In `src/App.svelte` use the generated component.

```svelte
<script lang="ts">
  import Button from "./spanui/components/button.svelte"
</script>

<Button variant="outline">Save</Button>
```

[Button examples](https://spanui.com/docs/components/svelte/button) · [Browse Svelte 5 components](https://spanui.com/standalone/svelte)

</details>

<details>
<summary><strong>Angular 20+</strong> · <code>src/spanui/components/button.ts</code></summary>

In `src/app/app.ts` use the generated component.

```ts
import { Component } from "@angular/core"
import { Button } from "../spanui/components/button"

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

Paste the contents of `spanui/components/button.html` inside your page's `<body>`. Keep the included `<style>` block. For interactive components, keep the script after the markup.

Prefer to copy by hand? Open a [React](https://spanui.com/standalone/react), [Vue](https://spanui.com/standalone/vue), [Svelte](https://spanui.com/standalone/svelte), [Angular](https://spanui.com/standalone/angular) or [HTML](https://spanui.com/standalone/html) example and choose **Copy component**.

## Find and preview components

Search by what you want to build. For example, “searchable dropdown” finds `combobox`.

```bash
npx spanui@latest search "searchable dropdown"
npx spanui@latest view combobox
npx spanui@latest add combobox --dry-run
```

Use `list` to see all available IDs. Use `view combobox --source` to print the exact file. Add `-f react`, `-f vue`, `-f svelte`, `-f angular` or `-f html` to inspect a specific framework.

## Layouts and themes

New projects use `src/spanui/components/` by default, even when you skip `init`. Plain HTML uses `spanui/components/` beside `index.html`. React and Vue also support layouts and dashboard widgets in `src/spanui/layouts/`.

```bash
npx spanui@latest add button card
npx spanui@latest add layout/grid layout/stack
```

To install every React or Vue layout and widget, run `npx spanui@latest add layouts`. React and Vue components and layouts import shared dependencies from local files. The CLI installs each dependency once, including `icons.ts` when needed. To install all components, layouts and widgets together, run `npx spanui@latest add components layouts`.

The example above creates these files in React. Vue uses `.vue` files.

```text
src/spanui/
├── components/
│   ├── button.tsx
│   └── card.tsx
└── layouts/
    ├── grid.tsx
    └── stack.tsx
```

For a theme, open [SpanUI Create](https://spanui.com/create) and choose **Get Code → Download ZIP**. Copy `spanui/` into `src/` and import `./spanui/theme.css` in your entry file. React and Vue include layouts by default. Keep the shared `icons.ts` file and any font files together with the downloaded folders. For HTML keep `spanui/` beside `index.html`.

## Choose a folder

To save a custom root for components and layouts, run `npx spanui@latest init --dir src/design` in a new project. This writes `spanui.json`. Use `--dir` on an individual command to override the root for that command.

**Upgrading from 0.4.x or earlier?** Existing `spanui.json` settings keep their folder structure. No files are moved. If you previously skipped initialization, preview the paths with `npx spanui@latest add button --dry-run`. To keep an older flat install, save your framework and original folder in `spanui.json`, for example `{"framework":"react","dir":"src/components/ui","split":false}`. For an older split install use `"dir": "src/ui"` and `"split": true`.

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
