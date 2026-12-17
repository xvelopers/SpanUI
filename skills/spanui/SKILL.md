---
name: spanui
description: Use when adding, composing, or customizing SpanUI components, forms, and blocks in a React, Vue, Svelte, Angular or plain HTML project. Applies to the native browser SpanUI library and its local MCP server.
---

# SpanUI

Match the existing project framework and import conventions. Components target plain HTML, React 19, Vue 3.5+, Svelte 5 or Angular 20+ with embedded CSS. They use browser APIs and need no extra UI packages.

## Find the right source

Run `npx spanui@latest init` in the project folder to save defaults in `spanui.json`. To add a component without setup, use `npx spanui@latest add <id>`. Add `-f <framework>` to override auto-detection. Preview with `--dry-run` and compare local edits with `npx spanui@latest diff <id>`. Use `npx spanui@latest mcp` for the packaged stdio server.

- Use framework `svelte` for a default .svelte import or `angular` for a named standalone .ts component. Add the latter to the host component imports and use `<span-{id}>`. Read the framework-specific API for bindable values and content projection.
- For plain HTML use `get_component` with `framework: "html"`. Copy the complete snippet from `/standalone/html-{id}.txt` or get separate HTML, CSS and optional JavaScript files from `/standalone/html-{id}.zip`. Keep the script immediately after the component. For HTML styles, call `list_examples` with `framework: "html"` and pass the exact suffix to `get_component`. For example, `color-picker` supports `circle`, `swatch` and `inline`. Blocks, pages and layout modules require React or Vue.
- The local SpanUI MCP server is read-only. Use `get_guide` with name `index`, `skill` or `full` for offline guidance. Call `search_components` with a name or intent. Specify the target framework consistently for search, metadata, examples and source. Read `describe_component` for the actual props, events, family, and related examples. Use `list_examples` to select a variant.
- For shared files request `get_component` with `format: "manifest"` first, then `format: "files"`. For React, Vue, Angular and Svelte, set `example: true` to include a working example. For a block or page use `get_page` with `mode: "manifest"` then `mode: "full"`. Request original assets with `includeAssets` where supported.
- Without MCP, read `/llms.txt` and `/llms-full.txt` from the project's SpanUI site. Use `/standalone/{framework}-{id}-api.json` for the current interface. The React, Vue, Svelte or Angular demo ZIP at `/standalone/{framework}-{id}-demo.zip` contains all local imports. In this repository, generated files are under `public/standalone` after the standalone build.

Use `npx spanui@latest add components` for all components without layouts. React and Vue support `npx spanui@latest add components layouts` for both groups, `npx spanui@latest add layout/grid layout/stack` for selected layouts and `npx spanui@latest add layouts` for all layouts and dashboard widgets. Short names like `grid` still work. Check `spanui.json` before installing. New projects install components in src/spanui/components/ (spanui/components/ for HTML) and layouts and dashboard widgets in src/spanui/layouts/. Initialization is optional.

In Create → Get Code, “Include layouts and dashboard widgets” is checked by default for React and Vue. Copy spanui/ into src/ and import ./spanui/theme.css. For HTML keep spanui/ beside index.html. Existing spanui.json settings are respected. Without a config, users continuing a pre-0.5 flat installation should first set dir to the original folder and split to false in spanui.json.

MCP get_layout files and get_page use the same spanui/ paths as modular ZIPs. Keep spanui/icons.ts beside the components/ and layouts/ folders. Single-component modules and their examples use local relative imports.

For themes, open [SpanUI Create](https://spanui.com/create). Share a preset link or export theme CSS and files through Get Code. A preset link describes the theme and framework, not the contents of a project.

## Compose and verify

- Reuse existing local modules. Compare contents before replacing customized components. Keep one copy of each dependency and helper, including `form-validation.ts`. If a single file is requested use the standalone export. For grouped imports follow the family archive's directory layout.
- Use the framework-specific useForm in use-form.ts with the shared createForm in form-validation.ts. Attach form.ref once and give each control a name. Request get_page in full mode for modular forms, including the listed helpers. For a single helper with its dependencies inlined pass `format: "standalone"`. Request individual modules with `get_form_module` for React, Vue or browser JavaScript. Use optional validators, field arrays, schema adapters and draft persistence only when needed. Validate submitted data on the server.
- For layouts request get_layout. Compose stack, inline, grid, container, page-header and page-content with app-shell, dashboard-layout, sidebar-layout, auth-layout, split-layout, block-page or block. Use format files for modular dependencies. Use get_page for layout-01 (shell), layout-02 (record panels) or layout-03 (movable workspace). Keep the form around the entire BlockPage, use stable section IDs and scope storage keys to the user and page.
- Keep CardHeader, CardContent and CardFooter as direct children of Card. Place DropdownMenuTrigger first, then DropdownMenuContent with its items. Use FieldLegend first in a FieldSet. Connect FieldLabel and FieldError to their control using unique IDs and aria-describedby.
- Match the actual event contract for each framework. Apply shared theme variables on a common ancestor. Preserve native keyboard operation, focus return and reduced motion.
- Check type safety, keyboard interaction, validation and narrow layouts in the host app. When editing the SpanUI repository, change canonical sources under `components` or generators under `tools`, rebuild, and verify both copy formats.
