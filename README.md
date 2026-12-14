<p align="center">
  <a href="https://spanui.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./.github/spanui-dark.svg">
      <img src="./.github/spanui-light.svg" alt="SpanUI" width="72" height="72">
    </picture>
  </a>
</p>

<h1 align="center">SpanUI</h1>

<p align="center">
  <a href="https://spanui.com/standalone/html"><img src="./src/components/framework-logos/html.svg" width="30" height="30" alt="HTML components"></a>
  &emsp;
  <a href="https://spanui.com/standalone/vue"><img src="./src/components/framework-logos/vue.svg" width="32" height="28" alt="Vue components"></a>
  &emsp;
  <a href="https://spanui.com/standalone/react"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="./src/components/framework-logos/react-dark.svg">
    <img src="./src/components/framework-logos/react.svg" width="33" height="30" alt="React components">
  </picture></a>
</p>

<p align="center">
  Copy components into your React, Vue or HTML project.<br>
  Each file includes its own CSS. Edit it directly, with no Tailwind setup.
</p>

<p align="center">
  <a href="https://spanui.com/docs">Documentation</a> ·
  <a href="https://spanui.com/blocks">Blocks</a> ·
  <a href="https://spanui.com/create">Theme editor</a> ·
  <a href="https://www.npmjs.com/package/spanui">npm</a> ·
  <a href="./LICENSE.md">MIT license</a>
</p>

## Installation

Open a terminal in your project folder. You’ll need **Node.js 22.12 or later** and **npm**. You can also [copy components without the CLI](#install-without-the-cli).

### 1. Set up SpanUI

```bash
npx spanui@latest init
```

SpanUI detects your framework and saves the settings in `spanui.json`. This step is optional. If detection fails, add `-f react`, `-f vue` or `-f html`.

### 2. Add a button

```bash
npx spanui@latest add button
```

This creates an editable file in your project. To preview the destination first, add `--dry-run`.

For React or Vue, `spanui add split-layout` places the layout in the `layouts/` subfolder of your configured UI directory. In template and block ZIPs, keep `ui/layouts/` alongside the components in `ui/` so relative imports resolve.

Dashboard widgets such as `metric-card` and `chart-panel` live in `ui/` alongside `card`.

### 3. Use the button

Expand your framework to see how to use the generated file.

<details>
<summary><strong>React 19</strong> · <code>src/components/ui/button.tsx</code></summary>

In `src/App.tsx`, import the named `Button` export.

```tsx
import { Button } from "./components/ui/button"

export default function App() {
  return <Button>Save</Button>
}
```

[Button examples](https://spanui.com/docs/components/react/button) · [Browse React components](https://spanui.com/standalone/react)

</details>

<details>
<summary><strong>Vue 3.5+</strong> · <code>src/components/ui/button.vue</code></summary>

In `src/App.vue`, import the component and use it in your template.

```vue
<script setup lang="ts">
import Button from "./components/ui/button.vue"
</script>

<template>
  <Button>Save</Button>
</template>
```

[Button examples](https://spanui.com/docs/components/vue/button) · [Browse Vue components](https://spanui.com/standalone/vue)

</details>

<details>
<summary><strong>Plain HTML</strong> · <code>ui/button.html</code></summary>

Paste the contents of `ui/button.html` inside the `<body>` of your page. The snippet includes its own CSS. For interactive components, keep the included script immediately after the markup.

[Button examples](https://spanui.com/docs/components/html/button) · [Browse HTML components](https://spanui.com/standalone/html)

</details>

[Installation guide](https://spanui.com/docs/installation) · [All CLI commands](packages/cli/README.md)

## Install without the CLI

1. Browse [React](https://spanui.com/standalone/react), [Vue](https://spanui.com/standalone/vue) or [HTML](https://spanui.com/standalone/html) components.
2. Open a component and choose **Copy component**.
3. For React or Vue, save the file with the name shown in the preview and import it into your app. For HTML, paste the snippet into your page body.

For a complete example, choose **Copy standalone** for a single file, **Copy modular** to reuse local imports, or **Download ZIP** for separate files and dependencies.

## Download a template

Open [Templates](https://spanui.com/templates) to try the Bloom Studio dashboard or the [FoldPDF document workspace](https://spanui.com/templates#fold-pdf). Download a Vue project and open `preview.html` offline. For development, run `npm install` and `npm run dev` in the extracted folder.

Edit [Bloom Studio](templates/bloom-studio) or [FoldPDF](templates/fold-pdf). Run `npm run generate` to package the current modular SpanUI files and build each preview and ZIP. Run `npm run test:templates` to check the downloads.

## Create a theme

Use [SpanUI Create](https://spanui.com/create) to preview colors, typography and corner radius. Choose **Get Code** to copy the CSS or download a ZIP with the components, theme and font. Open `index.html` to try the HTML download offline.

## Coding assistants

Connect your editor to the [read-only MCP server](https://spanui.com/docs/mcp) to search components and read their source. For Streamable HTTP, use `https://spanui.com/mcp`. To run locally over stdio, use the CLI.

```bash
npx spanui@latest mcp
```

[Component index](https://spanui.com/llms.txt) · [Full API guide](https://spanui.com/llms-full.txt) · [SpanUI skill](skills/spanui/SKILL.md)

## Run the site locally

Use Node.js 24 and npm. From this directory run the following commands.

```sh
npm run setup
npm run generate
npm run dev
```

Open [SpanUI](http://127.0.0.1:4000). The root lockfile covers the site, generator, CLI build and tests. The generator builds the ZIPs, previews, component source and MCP index under `public/standalone`. Run `npm run generate` after changing those sources.

## Work on the CLI

After running `npm run generate`, build and test the [CLI](packages/cli/README.md) with `npm run build:cli` and `npm run test:cli`. Run `npm run cli -- --help` to try the local build. See [CLI releases](packages/cli/RELEASING.md) for publishing.

## Contributing

- Edit a component’s CSS in [components/styles](components/styles). For example, changing `button.css` updates Button in React, Vue and HTML. Put shared browser behavior in [components/core](components/core). Keep rendering, state bindings and lifecycle hooks in the [React](components/react), [Vue](components/vue) and [HTML](components/html) adapters.
- Run `npm run generate` after edits. The generator embeds shared CSS and behavior in both copy formats. To use a component outside this repository, copy it from the docs or use the generated files in `public/standalone`.
- [The component catalog](components/catalog.ts) defines the public component IDs, usage notes and descriptions. The generator checks each registered framework for matching component files and demos before writing downloads. Some related components share [companion demos](tools/families.mjs).
- [The framework registry](components/frameworks.ts) defines the available frameworks, display names, versions and file extensions for the docs, downloads and MCP server. Register a framework once its adapters, previews and exports are ready.
- [Site routes](src/routes) and [documentation components](src/components) render the public site. Shared [site styles](src/styles) define the theme and responsive layouts. The generator copies the modular React layout exports into `src/generated/layouts` for the site to use. Edit [layout sources](tools/layouts) and regenerate to update them.
- [Example catalog](tools/examples/catalog.json) defines example order, titles and identifiers. Keep it in sync with the [templates](tools/examples).
- [Standalone guide](tools/README.md) covers the generator, forms, layouts and local MCP server.
- [Quality checks](tools/QA.md) and [migration notes](tools/SEPARATION.md) describe test coverage and remaining manual checks.

For component changes, include a regression test and verify both copy formats. With the docs server running, use `npm run test:parity` to compare React, Vue and HTML. See [component parity checks](tools/QA.md#component-parity) for coverage and single-file testing.

Use conventional commit titles such as `feat:` and `fix:` for changes that ship with the CLI. [How releases work](packages/cli/RELEASING.md)

## Build and verify

Use a clean checkout with Node.js 24 and npm. The browser tests also require Chrome.

```sh
npm run build:spanui
npm run typecheck
npm test
npm run test:production
```

The first command installs locked dependencies, generates exports and prerenders every page with TanStack Start and Vite. For later builds with dependencies installed, use `npm run build`. The production suite checks the built files and launches a temporary loopback server. Use `npm start` to serve the production build on port 4000.

## Contributors

- [Nauman (@naumanahmed19)](https://github.com/naumanahmed19)

## License and credits

SpanUI is released under the [MIT license](LICENSE.md). We adapted component designs, the homepage layout, example cards and documentation typography from [shadcn/ui](https://github.com/shadcn-ui/ui). The license retains shadcn’s original copyright notice.

Icon exports include notices for [Lucide](tools/icons/lucide-LICENSE) and [Tabler](tools/icons/tabler-LICENSE). The site loads Geist and Geist Mono locally via Fontsource. Standalone previews include the Geist license. The [attachment example](https://ui.shadcn.com/docs/components/base/attachment) provided the original photo selection. See [asset credits](tools/assets/attachment/README.md) for the example photos. Keep the relevant notices with redistributed files.
