# Standalone components

Open [SpanUI](http://127.0.0.1:4000) with the docs server running. Use **Copy component** to save a single file in a React 19, Vue 3.5+, Svelte 5.20+ or Angular 20+ project that supports TypeScript. Click the component name for usage and examples. Each component includes its styles. The previews inherit the page color scheme and use Geist. Copied controls inherit typography from their host.

## Svelte and Angular

[Native templates](native-template.mjs) turn the shared HTML sources into editable templates with Svelte snippets and Angular content projection. [The generator](native.mjs) includes the typed controls, native bindings and styles, compiles previews with the Svelte compiler and Angular AOT, and produces independent single-file and modular examples. Use a default import for Svelte and a named standalone component in Angular. Each component guide lists its supported inputs and bindings.

Run `npm run typecheck:svelte` after generation. Angular strict template checks run during generation. Run `npm run test:parity` and `npm run test:parity -- --standalone` against the site to check interactions and styles in all five targets. Blocks, page examples, layouts and form helper adapters currently target React and Vue.

## Plain HTML

Each [HTML adapter](../components/html) has a single root element in its HTML file. Use the existing `ui-*` classes so the [generator](html.mjs) can include the matching styles. When interaction needs JavaScript, add a file with the same base name (.ts or .js) exporting `mount(root)`. Import shared behavior from `../core/` as needed. The generator bundles it into a classic browser script and places it after the root in both the copyable snippet and the separate-file ZIP.

## Examples

Browse [React examples](http://127.0.0.1:4000/standalone/react/examples) or [Vue examples](http://127.0.0.1:4000/standalone/vue/examples). **Copy component** gives you the standalone component. Under Usage, **Copy standalone** gives you the entire example in one file. Open the arrow menu for **Copy modular** to keep local imports and **Download ZIP** includes the example and its component files. Save them together and reuse existing copies of shared controls.

Blocks and pages have the same three exports. **Copy standalone** gives you a complete React TSX or Vue SFC file. **Copy modular** gives you the entry file with local imports. **Download ZIP** includes the entry and every local dependency. The Code tab lets you inspect and copy individual files. Authentication and the right-to-left form simulate submission locally. Playground transforms text locally.

Use **Grid** on [Blocks](http://127.0.0.1:4000/blocks/all#blocks) for compact previews. Search within the category by title, ID or component. Select a thumbnail for the interactive view. Expand the component count for the dependency links.

## Grouped imports

Card, Dropdown Menu, Input OTP and Field offer a **Grouped imports** ZIP in each framework except HTML. Extract it alongside your example. Keep the family folder and the sibling `spanui-parts/` folder together. Other families use the same path for shared modules. Compare any customizations before replacing an existing module.

```ts
import { Card, CardHeader, CardTitle, CardContent } from "./card"
```

Vue standalone examples keep an editable setup script and template at the top. A second script bundles local components for the runtime-only Vue build. Use the modular ZIP to edit each component's own TypeScript and template.

## Working on components

Each component has one stylesheet in `components/styles/` with the same base name as its adapters. React imports the file as raw text for its style element. Vue references it with a style block’s `src` attribute. The HTML generator collects styles for the component and the other controls used in its markup and script. All five formats include the CSS in the download.

Use named imports from `../core/` for browser behavior shared across adapters. Keep these modules independent of React and Vue. For React and Vue, the generator inlines the module and its local dependency, including shared types. The HTML generator compiles the same helpers to browser JavaScript. Use named function, constant and type exports without aliases. Keep helpers private in downloads unless the adapter explicitly re-exports them, as Sonner does for `toast`.

See [Tabs for React](../components/react/tabs.tsx), [Tabs for Vue](../components/vue/tabs.vue), [HTML markup](../components/html/tabs.html), [HTML initialization](../components/html/tabs.js), [the shared behavior](../components/core/tabs.ts) and [the stylesheet](../components/styles/tabs.css) for an example.

## Production build

Use Node.js 24 and npm. Production builds use https://spanui.com by default. Set `VITE_SITE_URL` for a different origin. The clean build installs the locked dependencies and generates the catalog, templates, downloads and agent files before prerendering the site with TanStack Start and Vite. Chrome is required for browser tests.

```sh
npm run build:spanui
npm run typecheck
npm test
npm run test:production
```

The Svelte and Angular integration tests compare every demo archive with its compiled source and exercise dynamic options, two-way bindings, projected children and controlled dialogs. The integration tests also mount standalone and modular exports in React and Vue. They exercise dynamic Tabs and Command lists, a filtered invoice table, an asynchronous customer form and conditional checkout fields. The export suite checks the catalog, examples, form core and MCP responses. The production smoke test starts a temporary static file server for `dist/client/` on loopback, opens both frameworks' Select guides and previews, checks the ZIPs, API JSON and full agent guide, then stops the server. The root production script passes `--full` to check gallery deep links, highlighting and theme persistence, then test forms, form guides, layouts, blocks, pages, gallery and sitemap URLs on that server. To serve the build yourself, run `npm start`.

## Local development

From the project root, run the following commands.

```sh
npm run setup
npm run generate
npm run dev
```

With the server running, run `npm run test:gallery` in another terminal. It checks the source passed to the clipboard API against each file, without overwriting the system clipboard.

Run `npm run test:blocks` and `npm run test:pages` to check copy actions, documentation links, ZIP contents, responsive layouts and interactions. Both commands exercise modular previews by default. Append `-- --standalone` to either command to run the same checks against the generated single files.

The build reads the component preview names from [the local catalog](examples/catalog.json) and fails if a referenced example has no implementation. The example templates in `tools/examples`, `tools/blocks.mjs` and `tools/pages.mjs` generate framework-specific source. The build bundles the same source for preview.

Edit components in `components/{react,vue,html}`. After changing shared styles or behavior, compare all five previews with [the parity suite](QA.md#component-parity). Use the generated files for downloads and MCP responses. See the [pilot results](QA.md#dynamic-collections) and [repository assessment](SEPARATION.md). After editing a file, run `npm run generate` and refresh the browser. The production build runs it automatically. It generates isolated previews in `public/standalone`. The docs and preview tooling use development dependencies that are never imported by the copied components.

## Themes

Use the color swatches in the gallery before copying a component. The chosen palette goes into that component's style block. Neutral leaves the original source unchanged so the component can inherit custom properties such as `--primary`, `--accent`, `--muted`, `--ring` and `--radius` from your app. Set `color-scheme: dark` on the component's parent for dark mode.

## Agent files

The build generates /llms.txt, /llms-full.txt, and /standalone/{framework}-{id}-api.json from the catalog. The API files describe local options, inherited types, events, example dependencies and grouped imports. The MCP server reads the same data. The [SpanUI skill](../skills/spanui/SKILL.md) contains framework and file selection instructions. The build publishes a copy at /standalone/SKILL.md.

## Local MCP server

Run `npx spanui@latest mcp` to start the published server with Node.js 22.12 or later.

### Work from a source checkout

Run `npm ci` once. Run `npm run generate` to generate the previews and API index. Rebuild after changing source files or the catalog. Run `node tools/mcp-test.mjs` to check the server over stdio.

Launch `node tools/mcp.mjs` as a stdio server from the repository root. The server requires only Node. Configure your MCP client with an absolute path to the script, replacing the example path below.

```json
{
  "mcpServers": {
    "spanui": {
      "command": "node",
      "args": ["/absolute/path/to/SpanUI/tools/mcp.mjs"]
    }
  }
}
```

The server is read-only and works offline without a running website. Use these tools to fetch only the files you need.

| Tool | Example arguments | Result |
| --- | --- | --- |
| `get_guide` | `{"name":"index"}` | Generated library index. Choose `skill` for the agent instructions or `full` for the entire API guide. |
| `list_components` | `{}` | Component IDs shared by React, Vue, Svelte, Angular and HTML |
| `search_components` | `{"query":"searchable dropdown","kind":"component","framework":"vue","limit":3}` | Ranked matches by name, keywords, docs and variants. Use the target framework to match examples. HTML, Svelte and Angular exclude blocks and pages. Limit defaults to 5 and accepts 1–20. |
| `describe_component` | `{"framework":"vue","name":"select"}` | Filename, import, API, usage and variant suffixes |
| `list_examples` | `{"framework":"html","name":"color-picker"}` | Example titles and suffixes including `circle`, `swatch` and `inline` |
| `get_component` | `{"framework":"vue","name":"select"}` | Complete component with embedded CSS. Add `"example":true` for the demo or `"variant":"groups"` for a specific example. |
| `get_icons` | `{"framework":"vue","names":"PanelLeftIcon,XIcon"}` | Generate a local icons.ts module. Omit names to list icons or filter with query. |
| `get_form_module` | `{"framework":"vue","name":"use-form"}` | One form helper. Set `format` to `standalone` for one self-contained file. Use `form-validation` for the core and `javascript` for browser modules. |
| `get_page` | `{"framework":"react","name":"dashboard-01","mode":"manifest"}` | Entry filename and component filenames. Use `"mode":"standalone"` for one complete file, `"mode":"entry"` for just the modular entry or omit mode to get all modular files. |

For `get_component`, `format` accepts `standalone` (default for components), `modular` (default for React and Vue examples), `manifest` (entry and required filenames) and `files` (a filename to source map). For example, use `{"framework":"vue","name":"data-table","example":true,"format":"files"}` to get the complete modular demo. MCP replaces embedded sample photos in examples with lightweight SVG placeholders. Add `"includeAssets":true` for the original images.

## Icons

Import named icons from `./icons` in React and Vue. The build collects names from each entry and its dependencies. Standalone copies include the definitions. Modular ZIPs include a shared `icons.ts` containing only the required icons. When combining downloads, use the full module from [Icons](/docs/icons) or request the combined names with MCP.

The build reads the checked-in SVG data and licenses from `tools/icons/`. To add an icon, update the list in `sync-icons.mjs`, run `node tools/sync-icons.mjs` after `npm ci` at the repository root, then rebuild the previews. Keep the upstream license notices in the generated files.

## Layouts

Use Stack, Inline, Grid and Container for spacing and sizing. Compose PageHeader and PageContent inside DashboardLayout or use AuthLayout for centered and split sign-in pages. SidebarLayout and the Sidebar parts support grouped navigation. MetricCard and ChartPanel reuse Card. Each of these modules has React and Vue guides under Layouts.

Block standalone exports inline only the modules in the import graph. The build compacts their CSS and drops unused static variants of supported controls. Dynamic bindings keep the full variant set. Choose modular files for the complete variant styles when changing the example. PostCSS and esbuild run only during generation.

The React and Vue versions of AppShell, SplitLayout, BlockPage and Block share TypeScript behaviors and CSS under `tools/layouts/`. The generator creates independent modules, standalone copies and examples. Edit the source in that folder and run the standalone build. Use `npm run test:layouts` against the local docs server. Open [React layouts](/docs/layouts/react/app-shell), [Vue layouts](/docs/layouts/vue/app-shell) or [layout examples](/blocks/layouts).

[React Split Layout](/docs/layouts/react/split-layout) and [Vue Split Layout](/docs/layouts/vue/split-layout) show how to place filters, a summary or both beside a main view. The center fills any unused space. Add `resizable` for adjustable widths. The record browser in layout-02 also supports a toggleable project list and nested details.

MCP exposes `get_layout` with a framework, module name and optional format (standalone, modular, files or example). Request the complete blocks using `get_page` with layout-01, layout-02 or layout-03. Layout preferences are only stored when a storage key is supplied.

Modular layout, page and block ZIPs use `ui/layouts/` for layouts and `ui/` for shared controls, icons and dashboard widgets. MetricCard and ChartPanel keep their existing layout guide URLs and MCP IDs. Keep form helpers beside the entry file. The CLI uses the same layout subfolder relative to its configured UI directory. Single-file copies still embed all local dependencies.

## Forms

Open [React forms](http://127.0.0.1:4000/docs/forms/react) or [Vue forms](http://127.0.0.1:4000/docs/forms/vue). Eight form blocks share the same sources as these guides. Edit templates in `tools/forms.mjs` and the framework-independent helper in `tools/form-validation.ts`. Rebuild before testing. Modular forms import the React hook or Vue composable in `use-form.ts`. Both wrap `createForm` in `form-validation.ts`. ZIPs and MCP file lists include the helpers each form uses. Download all six TypeScript modules from `/standalone/react-forms.zip` or `/standalone/vue-forms.zip`. For plain JavaScript import `createForm` from `/standalone/forms/form-validation.js`. Optional modules cover validators, repeated fields, external schemas and opt-in draft storage. Standalone forms inline it once. FieldLabel uses Label, FieldDescription provides hints, and FieldError announces validation failures. FieldGroup handles layout and FieldSet uses a native fieldset.

All example submissions run locally. Replace the submit callback with your endpoint, validate again on the server and return field messages keyed by name. Use `_form` for a general error. The account example simulates an asynchronous response.

Run `npm run test:forms` with the docs server running to check both modular and standalone outputs. For MCP, call `get_page` with `{"framework":"vue","name":"form-account","mode":"standalone"}`.
