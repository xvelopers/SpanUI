# [<img src="./public/spanui.svg" width="32" height="32" align="center" alt=""> SpanUI](https://spanui.com)

SpanUI is an [MIT-licensed](LICENSE.md) collection of components for plain HTML, React 19 and Vue 3.5+. React and Vue also include forms and layouts. Copy the source into your project and customize it there. Each component includes its own CSS and uses native browser APIs. No Tailwind setup is required.

[Documentation](https://spanui.com/docs) · [React components](https://spanui.com/standalone/react) · [Vue components](https://spanui.com/standalone/vue) · [HTML components](https://spanui.com/standalone/html) · [Blocks](https://spanui.com/blocks)

## Create a theme

Open [SpanUI Create](https://spanui.com/create) or choose **New** in the header. Try the overview or select an individual component. Customize colors, typography and corners, then share a preset link or choose **Get Code**. Copy the CSS into an app that already loads your font, or download a ZIP with components, theme CSS, the selected font and the overview icons. The HTML download opens offline with `index.html`.

## Use a component

For plain HTML, open a component such as [Tabs](https://spanui.com/docs/components/html/tabs) and choose **Copy component**. Paste the snippet into your page body. It includes the styles and any JavaScript needed. Keep the script directly after the markup. To edit the files separately, choose **Download ZIP**, extract the archive and open the HTML file in a browser. No npm installation or build step is needed.

For React or Vue, open a component in the gallery. Choose **Copy component**, save the file with the name shown below the preview, and import it into your app.

For a complete example, choose the format that fits your project.

- **Copy standalone** bundles the example and its local dependencies into one file.
- **Copy modular** keeps local imports so you can reuse components you already have.
- **Download ZIP** includes the example and its dependencies as separate files.

See the [standalone guide](tools/README.md) for forms, grouped imports, layouts, icons, and the local MCP server. Example forms simulate submission locally.

## Command line

The [SpanUI CLI](packages/cli/README.md) includes the component catalog and an offline MCP server. To build it from this checkout, use Node.js 24 and run the following commands at the repository root.

```sh
npm ci
npm run generate
npm run build:cli
npm run cli -- search "searchable dropdown"
npm run cli -- add button color-picker --framework vue --dry-run
npm run test:cli
```

To use this build in another project, run `npm pack ./packages/cli`, then install the resulting tarball as a dev dependency there. Run `npx spanui --help` after installing it. See [CLI releases](packages/cli/RELEASING.md) for publishing.

## Coding assistants

Read the [component index](https://spanui.com/llms.txt), [full API guide](https://spanui.com/llms-full.txt) or [SpanUI skill](skills/spanui/SKILL.md). The [local MCP server](https://spanui.com/docs/mcp) runs over stdio after generation. It can search by framework and return source files without editing your project.

## Run the site locally

Use Node.js 24 and npm. From this directory run the following commands.

```sh
npm run setup
npm run generate
npm run dev
```

Open [SpanUI](http://127.0.0.1:4000). The root lockfile covers the site, generator, CLI build and tests. The generator builds the ZIPs, previews, component source and MCP index under `public/standalone`. Run `npm run generate` after changing those sources.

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

## Build and verify

Use a clean checkout with Node.js 24 and npm. The browser tests also require Chrome.

```sh
npm run build:spanui
npm run typecheck
npm test
npm run test:production
```

The first command installs locked dependencies, generates exports and prerenders every page with TanStack Start and Vite. For later builds with dependencies installed, use `npm run build`. The production suite checks the built files and launches a temporary loopback server. Use `npm start` to serve the production build on port 4000.

### Self-host the documentation

The documentation site uses TanStack Start and Vite. Set `VITE_SITE_URL` to your public origin before building, then publish `dist/client/` at the site root. The generated site runs on a static host without a Node.js server.

Serve directory indexes, preserve query strings on redirects in `_redirects`, and return `404.html` with HTTP status 404 for missing pages. If your host ignores `_redirects`, configure equivalent 307 redirects.

To check the published site, set `PREVIEW_URL` to its URL and run `node tools/site-urls-test.mjs --all` with the same `VITE_SITE_URL`.

## Contributors

- [Nauman (@naumanahmed19)](https://github.com/naumanahmed19)

## Credits

The homepage layout, example cards, original component designs and documentation typography derive from [shadcn/ui](https://github.com/shadcn-ui/ui) under the [MIT license](LICENSE.md). Icon exports include notices for [Lucide](tools/icons/lucide-LICENSE) and [Tabler](tools/icons/tabler-LICENSE). The site loads Geist and Geist Mono locally via Fontsource. Standalone previews include the Geist license. The [attachment example](https://ui.shadcn.com/docs/components/base/attachment) provided the original photo selection. See [asset credits](tools/assets/attachment/README.md) for the example photos. Keep the relevant notices with redistributed files.
