# [SpanUI](https://spanui.com)

SpanUI is a collection of copyable TypeScript components, forms, layouts and complete examples for React 19 and Vue 3.5+. The components use native browser APIs and include their own CSS. The documentation site uses SpanUI components and native CSS with TanStack Start and Vite. Neither the site nor the components require Tailwind. Copied controls need only the host framework.

## Use a component

Open the [React gallery](https://spanui.com/standalone/react) or [Vue gallery](https://spanui.com/standalone/vue). Choose **Copy component** for a single file. In an example, **Copy standalone** includes all dependencies, **Copy modular** keeps local imports and **Download ZIP** includes those imports as separate files. Compare shared files before replacing customized components.

See the [standalone guide](tools/README.md) for forms, grouped imports, layouts, icons, agent files and the local MCP server. Example submissions are local simulations.

## Run the site locally

Use Node.js 24 and npm. From this directory run the following commands.

```sh
npm run setup
npm run generate
npm run dev
```

Open [SpanUI](http://127.0.0.1:4000). One root package and lockfile cover the site, generator and tests. The generator builds the ZIPs, previews, component source and MCP index under `public/standalone`. Run `npm run generate` after changing those sources.

## Where to make changes

- [Component sources](components) include React and Vue adapters, shared [TypeScript behaviors](components/core) and navigation.
- [Site routes](src/routes) and [documentation components](src/components) render the public site. Shared [site styles](src/styles) define the theme and responsive layouts. The generator copies the modular React layout exports into `src/generated/layouts` for the site to use. Edit [layout sources](tools/layouts) and regenerate to update them.
- [Example catalog](tools/examples/catalog.json) defines example order, titles and identifiers. Keep it in sync with the [templates](tools/examples).
- [Standalone guide](tools/README.md) covers the generator, forms, layouts and local MCP server.
- [Quality checks](tools/QA.md) and [migration notes](tools/SEPARATION.md) describe test coverage and remaining manual checks.

See the [release checklist](TODO.md) for outstanding work.

## Build and verify

For a custom deployment, set `VITE_SITE_URL` to the intended public origin before building. The production origin defaults to `https://spanui.com`. Use a clean checkout and install Chrome for the browser checks.

```sh
npm run build:spanui
npm run typecheck
npm test
npm run test:production
```

The first command installs locked dependencies, generates exports and prerenders every page with TanStack Start and Vite. For later builds with dependencies installed, use `npm run build`. The production suite checks the built files and launches a temporary loopback server. Use `npm start` to serve the production build on port 4000.

### Static deployment

Publish only `dist/client/` at the site root. Serve directory indexes, apply the 307 rules in `_redirects` with query strings intact and serve `404.html` with status 404 for missing pages. Configure equivalent rules if the host ignores that file. Avoid an SPA fallback. The build uses `dist/server/` to render HTML, and the deployed site runs without a Node server.

[Site paths](src/lib/paths.ts) drive prerendering and sitemap generation. [The site generator](scripts/generate-site.ts) also writes redirects, robots.txt, example indexes and highlighted code. After deployment, set `PREVIEW_URL` to the public site and run `node tools/site-urls-test.mjs --all` with the same origin setting.

### Cloudflare Workers

The Worker serves [SpanUI](https://spanui.com) and redirects www to the main domain. Run `npm run build:spanui` and `npm run test:production`, then deploy from the project root with `npx wrangler@4 deploy`. The Worker serves the prerendered pages, preserves preview filenames and redirects legacy URLs with their query strings.

## Contributors

- [Nauman (@naumanahmed19)](https://github.com/naumanahmed19)

## Credits

The homepage layout, example cards, original component designs and documentation typography derive from [shadcn/ui](https://github.com/shadcn-ui/ui) under the [MIT license](LICENSE.md). Icon exports include notices for [Lucide](tools/icons/lucide-LICENSE) and [Tabler](tools/icons/tabler-LICENSE). The site loads Geist and Geist Mono locally via Fontsource. Standalone previews include the Geist license. The [attachment example](https://ui.shadcn.com/docs/components/base/attachment) provided the original photo selection. See [asset credits](tools/assets/attachment/README.md) for the example photos. Keep the relevant notices with redistributed files.
