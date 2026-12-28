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
  <a href="https://spanui.com/standalone/svelte"><img src="./src/components/framework-logos/svelte.svg" width="32" height="32" alt="Svelte components"></a>
  &emsp;
  <a href="https://spanui.com/standalone/angular"><img src="./src/components/framework-logos/angular.svg" width="32" height="32" alt="Angular components"></a>
  &emsp;
  <a href="https://spanui.com/standalone/react"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="./src/components/framework-logos/react-dark.svg">
    <img src="./src/components/framework-logos/react.svg" width="33" height="30" alt="React components">
  </picture></a>
</p>

<p align="center">
  Copy components into your React, Vue, Svelte, Angular or HTML project.<br>
  Each file includes its own CSS. Edit it directly, with no Tailwind setup.
</p>

<p align="center">
  <a href="https://spanui.com/docs">Documentation</a> ·
  <a href="https://spanui.com/blocks">Blocks</a> ·
  <a href="https://spanui.com/create">Theme editor</a> ·
  <a href="https://www.npmjs.com/package/spanui">npm</a> ·
  <a href="./LICENSE.md">MIT license</a>
</p>

<div align="center">

[![Sponsor this project](https://pricekit.link/github/cafe/4cf24e.svg?text=Sponsor+this+project&color=10845f&motion=1)](https://pricekit.link/4cf24e)

</div>

## Installation

Open a terminal in your project folder. You’ll need **Node.js 22.12 or later** and **npm**. You can also [copy components without the CLI](#install-without-the-cli).

### 1. Set up SpanUI

```bash
npx spanui@latest init
```

For a new app, `init` saves the framework and folder in `spanui.json`, installs `theme.css` with local Geist fonts, and adds one import to a recognized entry file. The theme sets the page margin to zero, applies border-box sizing and follows the system color scheme. Preview the changes with `--dry-run`. If detection fails, add `-f react`, `-f vue`, `-f svelte`, `-f angular` or `-f html`.

For components only, skip this step or run `npx spanui@latest init --no-theme` to save settings without changing your app. You can install the default theme later with `npx spanui@latest add theme` or choose a preset with `npx spanui@latest add theme/breeze`. The CLI preserves edited stylesheets and prints setup instructions when it cannot identify a single entry file.

### 2. Add a button

```bash
npx spanui@latest add button
```

To install every component for your framework without layouts, run this command.

```bash
npx spanui@latest add components
```

Add `--dry-run` to preview the files. Running `npx spanui@latest` alone shows help and leaves your project unchanged.

This creates an editable file in your project. To preview the destination first, add `--dry-run`.

New projects use `src/spanui/components/` by default, even when you skip `init`. Plain HTML uses `spanui/components/` beside `index.html`. React and Vue also support layouts and dashboard widgets in `src/spanui/layouts/`.

```bash
npx spanui@latest add button card
npx spanui@latest add layout/grid layout/stack
```

To install every React or Vue layout and widget, run `npx spanui@latest add layouts`. Shared dependencies are added automatically. To install all components, layouts and widgets together, run `npx spanui@latest add components layouts`.

React and Vue `AppShell` use `--font-sans` with a system fallback. The shell includes no font files or page resets. The CLI and the theme builder generate the same `theme.css` and `fonts/` for a given preset.

**Upgrading from 0.4.x or earlier?** Existing `spanui.json` settings keep their folder structure. No files are moved. If you previously skipped initialization, preview the paths with `npx spanui@latest add button --dry-run`. To keep an older flat install, save your framework and original folder in `spanui.json`, for example `{"framework":"react","dir":"src/components/ui","split":false}`. For an older split install use `"dir": "src/ui"` and `"split": true`.

### 3. Use the button

Expand your framework to see how to use the generated file.

<details>
<summary><strong>React 19</strong> · <code>src/spanui/components/button.tsx</code></summary>

In `src/App.tsx`, import the named `Button` export.

```tsx
import { Button } from "./spanui/components/button"

export default function App() {
  return <Button>Save</Button>
}
```

[Button examples](https://spanui.com/docs/components/react/button) · [Browse React components](https://spanui.com/standalone/react)

</details>

<details>
<summary><strong>Vue 3.5+</strong> · <code>src/spanui/components/button.vue</code></summary>

In `src/App.vue`, import the component and use it in your template.

```vue
<script setup lang="ts">
import Button from "./spanui/components/button.vue"
</script>

<template>
  <Button>Save</Button>
</template>
```

[Button examples](https://spanui.com/docs/components/vue/button) · [Browse Vue components](https://spanui.com/standalone/vue)

</details>

<details>
<summary><strong>Svelte 5.20+</strong> · <code>src/spanui/components/button.svelte</code></summary>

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

<details>
<summary><strong>Plain HTML</strong> · <code>spanui/components/button.html</code></summary>

Paste the contents of `spanui/components/button.html` inside the `<body>` of your page. The snippet includes its own CSS. For interactive components, keep the included script immediately after the markup.

[Button examples](https://spanui.com/docs/components/html/button) · [Browse HTML components](https://spanui.com/standalone/html)

</details>

[Installation guide](https://spanui.com/docs/installation) · [All CLI commands](packages/cli/README.md)

## Install without the CLI

For [CSS-only styling](https://spanui.com/docs/css), add the jsDelivr CDN link inside `<head>` and place `class="span-ui"` on a wrapper.

```html
<link rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/xvelopers/SpanUI@main/components/spanui.min.css">
```

The CDN follows the main branch. To keep a fixed version, [download the stylesheet](https://spanui.com/spanui.min.css). Interactive snippets include their own CSS and scripts.

1. Browse [React](https://spanui.com/standalone/react), [Vue](https://spanui.com/standalone/vue), [Svelte](https://spanui.com/standalone/svelte), [Angular](https://spanui.com/standalone/angular) or [HTML](https://spanui.com/standalone/html) components.
2. Open a component and choose **Copy component**.
3. For React, Vue, Svelte or Angular, save the file with the name shown in the preview and import it into your app. For HTML, paste the snippet into your page body.

Search component examples for [React](https://spanui.com/standalone/react/examples), [Vue](https://spanui.com/standalone/vue/examples), [Svelte](https://spanui.com/standalone/svelte/examples), [Angular](https://spanui.com/standalone/angular/examples) or [HTML](https://spanui.com/standalone/html/examples). Open an example to try it, then switch from **Preview** to **Code**.

For a complete example, choose **Copy standalone** for a single file, **Copy modular** to reuse local imports, or **Download ZIP** for separate files and dependencies.

## Download a template

Open [Templates](https://spanui.com/templates) to try the Bloom Studio dashboard or the [FoldPDF document workspace](https://spanui.com/templates#fold-pdf). Choose React, Vue, Svelte, Angular or HTML and download the ZIP. Open `preview.html` offline. For HTML, edit `index.html` and `main.js` directly. For framework projects run `npm install` and `npm run dev` in the extracted folder.

Edit [Bloom Studio](templates/bloom-studio) or [FoldPDF](templates/fold-pdf). The [app shells](templates/apps) for React, Angular, Svelte and HTML use local custom elements backed by the same Vue screens. The runtime is bundled. Edit the included `widgets-src` project and run `npm install` and `npm run build` inside it to rebuild the widgets. Run `npm run generate` from the repository root to package the current modular SpanUI files and build all ten previews and ZIPs. Run `npm run test:templates` to check the downloads.

## Explore design systems

Open [Design](https://spanui.com/design) to try a public HTTPS page or start with a study like [Stripe](https://spanui.com/design/stripe.com). Component preview shows the same interactive overview as Create with the selected theme. Switch to Website preview to inspect detected elements when available or try an illustrative brand example. Copy a color, download DESIGN.md or select Customize to edit the theme in Create. The ZIP uses the framework selected in the header.

The extractor upgrades HTTP links to HTTPS, reads HTML and samples up to 16 linked stylesheets. It matches simple classes and inline styles to headings, actions and cards. It skips scripts and uses available SpanUI fonts, so responsive states and complex selectors may look different. Only the curated entries in [designs.ts](src/lib/designs.ts) get public pages and sitemap entries. Visitor results stay in the current page and are discarded on reload.

The gallery and brand pages are prerendered. For live URL extraction use the included Cloudflare Worker, Vite dev server or local preview server. A static file host alone cannot serve the extraction endpoint.

## Create a theme

Use [SpanUI Create](https://spanui.com/create) to try a style on the dashboard or an individual component. Start with Default, Minimal, Rounded or Compact, or try [Terminal](https://spanui.com/create?preset=Terminal), [Sketch](https://spanui.com/create?preset=Sketch), [Brutalist](https://spanui.com/create?preset=Brutalist) or [Editorial](https://spanui.com/create?preset=Editorial). Adjust colors, typography, corners and light or dark mode. Under **Advanced colors**, choose a background, card, border, text, muted text or primary button text color. Custom colors apply in both modes and travel with shared presets, copied CSS and ZIPs. Choose **Auto** to restore automatic button text contrast.

Click the style preview in the sidebar to browse large thumbnails. On mobile, open **Customize** first. Search for “game” to compare Adventure, Fantasy, Racing, Pixel, Woodland, Hologram and Gummy. Pick a thumbnail to apply the style, or use the left and right arrow keys on the sidebar preview to cycle through styles.

Try [Toolfolk](https://spanui.com/create?preset=Toolfolk) for cream backgrounds, pastel cards, orange buttons and offset shadows. The ZIP includes DM Sans for text and Bricolage Grotesque for headings. Load both fonts when copying only the CSS. Choosing a different font replaces both.

Try [Origami](https://spanui.com/create?preset=Origami) for paper folds or [Ticket](https://spanui.com/create?preset=Ticket) for perforated edges. For tactile controls, try [Studio](https://spanui.com/create?preset=Studio), [Aqua](https://spanui.com/create?preset=Aqua) or [Leather](https://spanui.com/create?preset=Leather).

Try [Risograph](https://spanui.com/create?preset=Risograph) for offset ink, [Bauhaus](https://spanui.com/create?preset=Bauhaus) for geometric shapes, [Comic](https://spanui.com/create?preset=Comic) for illustrated panels or [Pixel](https://spanui.com/create?preset=Pixel) for retro game controls.

Choose **Get Code** to copy the CSS or download a ZIP with the components, theme and font. For React and Vue, **Include layouts and dashboard widgets** is checked by default. Leave it checked to download a single `spanui/` folder with separate `components/` and `layouts/` directories. Copy it into `src/` and import `./spanui/theme.css`. If you copy only the CSS, load the selected font in your app or choose System. Open `index.html` to try the HTML download offline. See [Theming](https://spanui.com/docs/theming) for previews and setup instructions for your framework.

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

## Work on the blog

Open [Blog](http://127.0.0.1:4000/blog) to check articles and category filters. Add a post to `blogPaths` in [the catalog](src/lib/blog.ts), then register its article component in [the article route](src/routes/blog.$slug.tsx) and its cover in [BlogArt](src/components/blog-art.tsx). The first entry is featured. The catalog also feeds site search, prerendering and the sitemap.

[Interactive examples](src/lib/blog-examples.ts) use the docs Preview and Code controls. The sandboxed preview, clipboard, new tab and ZIP all use the same HTML. Add short samples to [blog snippets](src/lib/blog-snippets.ts) with a filename extension that matches the language. Run `npm run generate` to rebuild Shiki highlighting and downloads. Keep the existing comparison and tutorial URLs stable when updating their content. Run `npm run build` and `npm run test:production` to check the static articles, metadata, copies and navigation.

### Blog indexing

All articles are readable from launch. The Blog homepage, docs and existing comparison URLs are eligible for search immediately. On the first request for the Blog, one of its articles or the sitemap, the Cloudflare Worker records release times in the `BLOG_SCHEDULE` Durable Object. The first article in `blogPaths` becomes eligible after 48 hours, then one more every 48 hours. New URLs join the end of the queue. If the last release was over 48 hours ago, the first new arrival is eligible immediately. Reordering the list or redeploying does not move saved dates.

Deploy with [the Worker configuration](wrangler.jsonc) to keep this schedule. Pending pages return `X-Robots-Tag: noindex` and stay out of `/sitemap.xml`. Keep crawling enabled in robots.txt so Google can read the header. Search engines control their own crawl and indexing times. The local production preview simulates a fresh launch at build time. A static-only host lacks the Worker’s headers and automatic releases. Run `node tools/blog-indexing-test.mjs` to simulate the full schedule.

## Work on the CLI

After running `npm run generate`, build and test the [CLI](packages/cli/README.md) with `npm run build:cli` and `npm run test:cli`. Run `npm run cli -- --help` to try the local build. See [CLI releases](packages/cli/RELEASING.md) for publishing.

## Contributing

- Edit a component’s CSS in [components/styles](components/styles). For example, changing `button.css` updates Button in React, Vue, Svelte, Angular and HTML. Put shared browser behavior in [components/core](components/core). Keep rendering, state bindings and lifecycle hooks in the [React](components/react), [Vue](components/vue), [HTML](components/html) and [Svelte and Angular](tools/native-template.mjs) adapters.
- Run `npm run generate` after edits. The generator embeds shared CSS and behavior in both copy formats. To use a component outside this repository, copy it from the docs or use the generated files in `public/standalone`.
- [The component catalog](components/catalog.ts) defines the public component IDs, usage notes and descriptions. The generator checks each registered framework for matching component files and demos before writing downloads. Some related components share [companion demos](tools/families.mjs).
- [The framework registry](components/frameworks.ts) defines the available frameworks, display names, versions and file extensions for the docs, downloads and MCP server. Register a framework once its adapters, previews and exports are ready.
- [Site routes](src/routes) and [documentation components](src/components) render the public site. Shared [site styles](src/styles) define the theme and responsive layouts. The generator copies the modular React layout exports into `src/generated/layouts` for the site to use. Edit [layout sources](tools/layouts) and regenerate to update them.
- [Example catalog](tools/examples/catalog.json) defines example order, titles and identifiers. Keep it in sync with the [templates](tools/examples).
- [Standalone guide](tools/README.md) covers the generator, forms, layouts and local MCP server.
- [Quality checks](tools/QA.md) and [migration notes](tools/SEPARATION.md) describe test coverage and remaining manual checks.

For component changes, include a regression test and verify both copy formats. With the docs server running, use `npm run test:parity` to compare React, Vue, Svelte, Angular and HTML. See [component parity checks](tools/QA.md#component-parity) for coverage and single-file testing.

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
